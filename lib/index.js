import path from 'node:path'
import os from 'node:os'
import { Store, inventory, check } from './storage.js'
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
    for (const { header: h, sizeBytes = 0, location, revision } of snapshots) {
      const { id, cwd = '', createdAt, origin, parentSession } = h
      if (location?.path) {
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
        pinned: w.pinnedSessionIds.includes(id),
        state: w.archivedSessionIds.includes(id) ? 'archived' : 'active',
        sizeBytes,
        revision,
        // Reconcile a final snapshot once after a turn (or a pre-0.1.2 mounted flag).
        stale: !old || old.stale || !revision || old.revision !== revision || running || old.live === true,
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
            Object.assign(row, metrics(log, row.createdAt), { snapshotAt: Date.now(), stale: false })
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
      await store.save()
    }
    if (only) return rows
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
    await store.save()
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
    return { rows, summary }
  }

  async function dispatch({ action, ids, format, query, confirmed, token }) {
    if (action === 'previewEmpty' || action === 'cleanEmpty') return cleanup({ action, confirmed, token })
    // Status updates must not touch the ledger or rescan the session logs.
    if (action === 'running') return ctx.agents.list().filter((a) => store.running(a.id)).map((a) => a.id)
    await store.load()
    if (action === 'count')
      return Object.values(store.rows).filter((r) => r.state === 'deleted' && !r.purgedAt).length
    if (action === 'list' || action === 'scan') return scan(action === 'scan')
    if (action === 'search') {
      check(typeof query === 'string' && query.trim(), 'invalid')
      const hits = []
      let cursor
      do {
        const page = await q.searchSessions({ query, limit: 50, cursor })
        hits.push(...page.items.map((hit) => hit.header.id))
        cursor = page.nextCursor
      } while (cursor)
      return hits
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
      const records = []
      for (const id of ids) {
        const row = store.rows[id]
        check(row && row.state !== 'deleted', 'missing')
        records.push({ row, log: await q.readSession(id) })
      }
      if (action === 'detail')
        return conversation(records[0].log)
          .filter((m) => m.role === 'user')
          .slice(-5)
          .map((m) => m.text.slice(0, 300))
      check(['md', 'json'].includes(format), 'invalid')
      return exportContent(records, format)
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
  return (request) => {
    const task = tail.then(() => dispatch(request))
    tail = task.catch(() => {})
    return task
  }
}

export function apply(ctx, config) {
  const run = createManager(ctx, config)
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
          return reply({ value: await run(await request.json()) })
        } catch (e) {
          return reply({ error: e.message }, 400)
        }
      },
    }),
  )
}
