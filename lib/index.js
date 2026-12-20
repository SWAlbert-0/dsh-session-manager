import path from 'node:path'
import { projectZip } from './zip.js'
import os from 'node:os'
import { Store, inventory, check, movable } from './storage.js'
import { metrics, conversation, exportContent } from './shared.js'
import { emptyCleanup } from './empty.js'

export const inject = ['connection', 'agents', 'sessions', 'sessionPersistence', 'sessionQuery', 'workspaceRegistry']
const operations = new Map(['archive', 'unarchive', 'pin', 'unpin'].map((a) => [a, a + 'Session']))
const moves = ['trash', 'restore', 'purge']
export function createManager(ctx, config = {}) {
  const home = path.resolve(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'))
  const store = new Store(ctx, {
    root: path.resolve(config.root || path.join(home, 'sessions')),
    cache: path.join(home, 'storages/session_projcache/sessions'),
    ledgerPath: path.resolve(
      config.ledgerPath || path.join(process.env.APPDATA || home, 'dsh-session-manager/ledger.json'),
    ),
  })
  const { sessionPersistence: p, sessionQuery: q, workspaceRegistry: w } = ctx
  const cleanup = emptyCleanup(ctx, store)
  async function scan(full, only) {
    const previous = JSON.stringify(store.rows)
    const archived = new Set(w.archivedSessionIds)
    const pinned = new Set(w.pinnedSessionIds)
    const snapshots = only
      ? (await Promise.all(only.map((id) => p.stat(id)))).filter(Boolean)
      : await p.list()
    const projects = new Map()
    for (const project of w.list()) for (const id of project.sessionIds) projects.set(id, project)
    const indexed = new Set()
    const changed = []
    const rows = []
    let bytes = 0
    let conflicts = 0
    for (const { header: h, sizeBytes = 0, location, revision, formatStatus } of snapshots) {
      const { id, cwd = '', createdAt, origin, parentSession } = h
      if (location?.kind === 'jsonl' && location.path && path.isAbsolute(location.path) &&
          path.basename(path.dirname(location.path)) === id) {
        indexed.add(path.dirname(location.path))
        // <root>/<project>/<session>/<log>: three levels above the log file.
        if (!config.root && !store.rootAdopted)
          store.adoptRoot(path.dirname(path.dirname(path.dirname(location.path))))
      }
      bytes += sizeBytes
      const old = store.rows[id]
      // One stale ledger row must never blank the whole inventory.
      if (old?.state === 'deleted') {
        conflicts++
        continue
      }
      const project = projects.get(id)
      const running = store.running(id)
      const row = {
        ...old,
        id,
        cwd,
        createdAt,
        origin,
        parentSession,
        workspaceId: project?.id,
        project: project?.title || project?.path || cwd,
        title: old?.title || id,
        orphan: !project,
        live: running,
        fileBacked: movable({ header: h, location, formatStatus }),
        pinned: pinned.has(id),
        state: archived.has(id) ? 'archived' : 'active',
        sizeBytes,
        revision,
        // Reconcile a final snapshot once after a turn (or a pre-0.1.2 mounted flag).
        stale: !old?.breakdown || old.stale || !revision || old.revision !== revision || running || old.live === true,
      }
      delete row.lostAt
      if (row.stale) changed.push(row)
      rows.push(row)
    }
    if (full) {
      const byId = new Map(changed.map((r) => [r.id, r]))
      const titles = changed.length ? await q.readTitleSnapshots([...byId.keys()]) : []
      for (const result of titles)
        if (result.status === 'fulfilled') {
          const { session, title } = result.value
          const row = byId.get(session.id)
          if (row && title) row.title = title.title
        }
      let next = 0
      async function worker() {
        while (next < changed.length) {
          const row = changed[next++]
          try {
            const log = await q.readSession(row.id)
            const breakdown = { days: Object.create(null), models: Object.create(null) }
            Object.assign(row, metrics(log, row.createdAt, breakdown), {
              breakdown, snapshotAt: Date.now(), stale: false,
            })
          } catch {
            row.stale = true
          }
        }
      }
      await Promise.all(Array.from({ length: 3 }, worker))
      for (const row of rows) {
        row.live = store.running(row.id)
        store.rows[row.id] = row
      }
    }
    const publicRow = ({ breakdown, ...row }) => row
    if (only) {
      if (previous !== JSON.stringify(store.rows)) await store.save()
      return rows.map(publicRow)
    }
    const { disk, folders } = await inventory(store.root)
    const known = new Set(rows.map((r) => r.id))
    const extra = folders.filter((f) => !indexed.has(f.folder) && !known.has(f.id))
    const present = new Set(snapshots.map((s) => s.header.id))
    for (const [id, row] of Object.entries(store.rows)) {
      if (row.pending || row.state === 'deleted' || present.has(id)) continue
      row.state = 'lost'
      row.live = false
      row.lostAt ??= Date.now()
    }
    if (previous !== JSON.stringify(store.rows)) await store.save()
    const deleted = Object.values(store.rows).filter((r) => r.state === 'deleted')
    const lost = Object.values(store.rows).filter((r) => r.state === 'lost')
    rows.push(
      ...deleted,
      ...lost,
      ...extra.map((f) => ({
        ...f,
        title: f.id,
        project: path.basename(path.dirname(f.folder)),
        orphan: true,
        state: f.empty ? 'empty' : 'unindexed',
      })),
    )
    const summary = {
      bytes,
      disk,
      extra: extra.length,
      empty: extra.filter((f) => f.empty).length,
      deleted: deleted.length,
      count: snapshots.length,
      conflicts,
      lost: lost.length,
      orphans: rows.filter((r) => r.orphan && ['active', 'archived'].includes(r.state)).length,
      deletedBytes: deleted.reduce((n, r) => n + r.sizeBytes, 0),
      trash: deleted.filter((r) => !r.purgedAt).length,
    }
    for (const key of ['tokensIn', 'tokensOut', 'turns', 'duration'])
      summary[key] = rows.reduce((n, r) => n + (r[key] || 0), 0)
    // Rankings cover indexed sessions. Lifetime metrics also retain deleted history.
    const days = new Map(), models = new Map(), usage = new Map()
    const add = (map, key, amount) => map.set(key, (map.get(key) ?? 0) + amount)
    const top = (map) => [...map].sort((a, b) => b[1] - a[1]).slice(0, 5)
    for (const row of rows) {
      if (!['active', 'archived'].includes(row.state)) continue
      for (const [key, n] of Object.entries(row.breakdown?.days ?? {})) add(days, key, n)
      for (const [key, n] of Object.entries(row.breakdown?.models ?? {})) add(models, key, n)
      add(usage, row.project, (row.tokensIn ?? 0) + (row.tokensOut ?? 0))
    }
    summary.insights = { days: Object.fromEntries(days), models: top(models), projects: top(usage) }
    return { rows: rows.map(publicRow), summary }
  }

  async function dispatch({ action, ids, format, query, confirmed, token }, signal) {
    if (action === 'previewEmpty' || action === 'cleanEmpty') return cleanup({ action, confirmed, token })
    // Status updates must not touch the ledger or rescan the session logs.
    if (action === 'running') return ctx.agents.list().filter((a) => store.running(a.id)).map((a) => a.id)
    if (action !== 'search') await store.load()
    if (action === 'count')
      return Object.values(store.rows).filter((r) => r.state === 'deleted' && !r.purgedAt).length
    if (action === 'list' || action === 'scan') return scan(action === 'scan')
    if (action === 'search') {
      check(typeof query === 'string' && query.trim(), 'invalid')
      const hits = new Set(), seen = new Set()
      let cursor
      do {
        signal?.throwIfAborted()
        const page = await q.searchSessions({
          query: query.trim(), limit: 50, cursor,
          eventFilters: [
            { kind: 'type', values: ['user/message', 'assistant/message'] },
            { kind: 'surface', values: ['current'] },
          ],
        }, { signal })
        signal?.throwIfAborted()
        for (const hit of page.items) hits.add(hit.header.id)
        cursor = page.nextCursor
        check(!cursor || !seen.has(cursor), 'invalid')
        seen.add(cursor)
      } while (cursor)
      return [...hits]
    }
    check(
      Array.isArray(ids) &&
        ids.length &&
        new Set(ids).size === ids.length &&
        ids.every((id) => typeof id === 'string' && /^[a-zA-Z0-9_-]+$/.test(id)),
      'invalid',
    )
    if (action === 'preview') return scan(true, ids)
    if (action === 'detail' || action === 'export') {
      async function* readRecords() {
        for (const id of ids) {
          signal?.throwIfAborted()
          const row = store.rows[id]
          check(row && row.state !== 'deleted', 'missing')
          yield { row, log: await q.readSession(id) }
        }
      }
      if (action === 'detail') {
        const { value } = await readRecords().next()
        return conversation(value.log)
          .filter((m) => m.role === 'user')
          .slice(-5)
          .map((m) => m.text.slice(0, 300))
      }
      if (format === 'zip') return projectZip(readRecords())
      check(['md', 'json'].includes(format), 'invalid')
      return exportContent(await Array.fromAsync(readRecords()), format)
    }
    check(operations.has(action) || moves.includes(action), 'invalid')
    check(action !== 'purge' || confirmed === true, 'confirm')
    const done = [],
      failed = []
    for (const id of ids) {
      const row = store.rows[id]
      let error
      try {
        check(row, 'missing')
        if (operations.has(action)) {
          check(row.state !== 'deleted', 'missing')
          await w[operations.get(action)](id)
        } else await store.move(row, action)
        done.push(id)
      } catch (e) {
        error = e.message
        failed.push({ id, error })
      }
      if (moves.includes(action)) await store.log(action, id, row?.sizeBytes || 0, error)
      if (row?.pending) await store.load()
    }
    return { done, failed }
  }
  let tail = Promise.resolve()
  // Activity and search never mutate the ledger or join the filesystem transaction queue.
  return (request, signal) => {
    if (['running', 'search'].includes(request.action)) return dispatch(request, signal)
    const task = tail.then(() => dispatch(request, signal))
    tail = task.catch(() => {})
    return task
  }
}

export function apply(ctx, config) {
  const run = createManager(ctx, config)
  const listeners = new Set()
  let revision = 0
  const notify = () => {
    revision++
    for (const finish of listeners) finish()
  }
  for (const event of ['agent/status', 'agent/created', 'agent/disposed']) ctx.on?.(event, notify)
  async function activity(since, signal) {
    if (since === revision && !signal?.aborted && listeners.size < 32) {
      await new Promise((resolve) => {
        const timer = setTimeout(finish, 20000)
        function finish() {
          clearTimeout(timer)
          signal?.removeEventListener('abort', finish)
          listeners.delete(finish)
          resolve()
        }
        listeners.add(finish)
        signal?.addEventListener('abort', finish, { once: true })
      })
    }
    return { revision, ids: await run({ action: 'running' }) }
  }
  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/session-manager/rpc',
      methods: ['POST'],
      requestBody: 'buffered',
      async fetch(request) {
        const reply = (value, status = 200) =>
          Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } })
        if (
          request.headers.get('x-session-manager') !== '1' ||
          request.headers.get('sec-fetch-site') === 'cross-site'
        )
          return reply({ error: 'invalid' }, 403)
        try {
          const input = await request.json()
          const value = input.action === 'activity'
            ? await activity(input.since, request.signal)
            : await run(input, request.signal)
          return reply({ value })
        } catch (e) {
          return reply({ error: e.message }, 400)
        }
      },
    }),
  )
}
