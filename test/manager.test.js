import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import syncFs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { apply, createManager } from '../lib/index.js'
import { metrics } from '../lib/shared.js'
import { Store } from '../lib/storage.js'

// Fixtures stay inside the package so no scratch state lands outside it.
const scratch = fileURLToPath(new URL('../.test-tmp/', import.meta.url))

const log = {
  inheritedEventCount: 1,
  events: [
    { type: 'assistant/message', time: 0, data: { usage: { inputTokens: 100, outputTokens: 5 } } },
    { type: 'user/message', time: 11, data: { content: [{ type: 'text', text: 'hello' }] } },
    {
      type: 'assistant/message',
      time: 15,
      data: {
        message: { source: { model: 'demo' }, content: [{ type: 'text', text: 'world' }] },
        usage: { inputTokens: 6, outputTokens: 4, totalTokens: 13 },
      },
    },
    { type: 'turn/end', time: 21, data: {} },
  ],
}
async function fixture(t) {
  await fs.mkdir(scratch, { recursive: true })
  const dir = await fs.mkdtemp(path.join(scratch, 'run-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const root = path.join(dir, 'sessions'),
    ledgerPath = path.join(dir, 'ledger.json')
  const ids = ['a', 'b', 'c'].map((id) => 'session-test-' + path.basename(dir) + '-' + id)
  const file = (id) => path.join(root, 'project', id, 'session.v4.jsonl.zstd')
  const snaps = new Map()
  for (const id of ids) {
    await fs.mkdir(path.dirname(file(id)), { recursive: true })
    await fs.writeFile(file(id), 'abc')
    snaps.set(id, {
      header: { id, createdAt: 10, cwd: 'project' },
      location: { kind: 'jsonl', path: file(id) },
      revision: '1',
      sizeBytes: 3,
    })
  }
  await fs.mkdir(path.join(root, 'project', 'empty'))
  const mounted = [],
    agents = new Map(),
    stats = { reads: 0, closes: 0 }
  const w = {
    list: () => [{ id: 'w', path: 'project', sessionIds: ids.slice(0, 2) }],
    archivedSessionIds: [],
    pinnedSessionIds: [ids[0]],
    archiveSession(id) {
      this.archivedSessionIds.push(id)
      this.unpinSession(id)
    },
    unarchiveSession(id) {
      this.archivedSessionIds = this.archivedSessionIds.filter((x) => x !== id)
    },
    pinSession(id) {
      this.pinnedSessionIds.push(id)
    },
    unpinSession(id) {
      this.pinnedSessionIds = this.pinnedSessionIds.filter((x) => x !== id)
    },
  }
  const p = {
    async stat(id) {
      if (await fs.stat(file(id)).catch(() => null)) return snaps.get(id)
    },
    async list() {
      return (await Promise.all(ids.map(this.stat))).filter(Boolean)
    },
    open() {
      return {
        close() {
          stats.closes++
        },
      }
    },
  }
  const ctx = {
    sessions: { list: () => mounted },
    agents: { get: (id) => agents.get(id), list: () => [...agents.values()] },
    workspaceRegistry: w,
    sessionPersistence: p,
    sessionQuery: {
      readTitleSnapshots: (keys) =>
        keys.map((id) => ({
          status: 'fulfilled',
          value: { session: { id }, title: { title: 'Test ' + id } },
        })),
      readSession: () => {
        stats.reads++
        return log
      },
      searchSessions: ({ cursor }) => ({
        items: [snaps.get(ids[cursor ? 1 : 0])],
        nextCursor: cursor ? undefined : '2',
      }),
    },
  }
  const config = { root, ledgerPath }
  const run = createManager(ctx, config),
    scan = await run({ action: 'scan' })
  return { ids, run, scan, ctx, config, w, p, stats, mounted, agents, file, snaps, dir }
}
test('usage, message counts and times exclude the inherited prefix', () => {
  assert.deepEqual(metrics(log, 10), {
    messages: 2,
    events: 3,
    turns: 1,
    tokensIn: 9,
    tokensOut: 4,
    lastActiveAt: 21,
    duration: 10,
  })
})
test('index, physical inventory, titles, cache, search and export', async (t) => {
  const { run, scan, ids, stats, snaps } = await fixture(t)
  assert.equal(scan.summary.disk, 9)
  assert.equal(scan.summary.bytes, 9)
  assert.equal(scan.summary.empty, 1)
  assert.equal(scan.summary.orphans, 1)
  assert.equal(scan.rows[0].title, 'Test ' + ids[0])
  await run({ action: 'scan' })
  assert.equal(stats.reads, 3)
  snaps.get(ids[1]).revision = '2'
  await run({ action: 'scan' })
  assert.equal(stats.reads, 4)
  assert.deepEqual(await run({ action: 'search', query: 'hello' }), ids.slice(0, 2))
  assert.deepEqual(await run({ action: 'detail', ids: [ids[0]] }), ['hello'])
  assert.match(await run({ action: 'export', ids, format: 'md' }), /hello[\s\S]+world/)
  assert.equal(JSON.parse(await run({ action: 'export', ids, format: 'json' })).length, 3)
})
test('batch trash, restart, restore, purge and retained totals', async (t) => {
  const { run, ids, ctx, config, w, file, dir } = await fixture(t)
  assert.deepEqual((await run({ action: 'trash', ids })).done, ids)
  assert.deepEqual(w.archivedSessionIds, ids.slice(0, 2))
  const restart = createManager(ctx, config)
  const { summary } = await restart({ action: 'scan' })
  assert.equal(summary.trash, 3)
  assert.equal(summary.deletedBytes, 9)
  assert.equal(summary.disk, 0)
  assert.equal(summary.tokensIn, 27)
  await assert.rejects(restart({ action: 'detail', ids }), /missing/)
  await assert.rejects(restart({ action: 'purge', ids }), /confirm/)
  assert.deepEqual((await restart({ action: 'restore', ids: [ids[0]] })).done, [ids[0]])
  assert.equal(await fs.readFile(file(ids[0]), 'utf8'), 'abc')
  assert.deepEqual(w.pinnedSessionIds, [ids[0]])
  assert.deepEqual(
    (await restart({ action: 'purge', ids: ids.slice(1), confirmed: true })).done,
    ids.slice(1),
  )
  const final = await createManager(ctx, config)({ action: 'scan' })
  assert.equal(final.summary.tokensIn, 27)
  assert.equal(final.summary.trash, 0)
  assert.equal(final.rows.filter((r) => r.purgedAt).length, 2)
  assert.equal(
    final.rows.filter((r) => r.purgedAt).some((r) => 'originalPath' in r || 'wasArchived' in r),
    false,
  )
  assert.equal((await fs.readFile(path.join(dir, 'audit.jsonl'), 'utf8')).trim().split('\n').length, 6)
})
test('running, locked, unsafe and changed sessions stay in place', async (t) => {
  const { run, ids, p, snaps, agents, file } = await fixture(t)
  agents.set(ids[0], { id: ids[0], status: 'running' })
  const open = p.open
  p.open = () => {
    throw Error('owned')
  }
  delete snaps.get(ids[2]).location
  assert.deepEqual(
    (await run({ action: 'trash', ids })).failed.map((f) => f.error),
    ['live', 'busy', 'unsafePath'],
  )
  p.open = open
  snaps.get(ids[1]).revision = 'new'
  assert.equal((await run({ action: 'trash', ids: [ids[1]] })).failed[0].error, 'changed')
  await assert.rejects(run({ action: 'trash', ids: ['..'] }), /invalid/)
  for (const id of ids) assert.equal(await fs.readFile(file(id), 'utf8'), 'abc')
})
test('restore refuses occupied destination, queue serializes competing moves', async (t) => {
  const {
    run,
    ids: [id],
    file,
  } = await fixture(t)
  const [a, b] = await Promise.all([1, 2].map(() => run({ action: 'trash', ids: [id] })))
  assert.equal(a.done.length, 1)
  assert.equal(b.failed.length, 1)
  await fs.mkdir(path.dirname(file(id)))
  assert.equal((await run({ action: 'restore', ids: [id] })).failed[0].error, 'conflict')
  assert.equal(await run({ action: 'count' }), 1)
})
test('recover interrupted move at the next load', async (t) => {
  const {
    ctx,
    config,
    ids: [id],
    file,
    dir,
  } = await fixture(t)
  const store = new Store(ctx, { ...config, cache: dir })
  await store.load()
  const row = store.rows[id]
  Object.assign(row, { pending: 'trash', originalPath: path.dirname(file(id)), deletedAt: 25 })
  await store.save()
  const { bin, src, payload, manifest } = await store.paths(row)
  await fs.mkdir(bin)
  await fs.writeFile(manifest, JSON.stringify(row))
  await fs.rename(src, payload)
  const run = createManager(ctx, config)
  assert.equal(await run({ action: 'count' }), 1)
  assert.equal((await run({ action: 'restore', ids: [id] })).done.length, 1)
})
test('RPC requires the plugin header and rejects cross-site requests', async (t) => {
  const { ctx, config } = await fixture(t)
  let route
  ctx.connection = { fetch: { register: (r) => (route = r) } }
  ctx.effect = (f) => f()
  apply(ctx, config)
  const post = (headers) =>
    route.fetch(
      new Request('http://localhost' + route.path, { method: 'POST', headers, body: '{"action":"count"}' }),
    )
  assert.equal((await post({})).status, 403)
  assert.equal((await post({ 'x-session-manager': '1', 'sec-fetch-site': 'cross-site' })).status, 403)
  assert.deepEqual(await (await post({ 'x-session-manager': '1' })).json(), { value: 0 })
})

test('late activity rolls back archive and pin before moving a session', async (t) => {
  const {
    run,
    w,
    agents,
    ids: [id],
    file,
  } = await fixture(t)
  const archive = w.archiveSession.bind(w)
  w.archiveSession = (key) => {
    archive(key)
    agents.set(id, { id, status: 'running' })
  }
  assert.equal((await run({ action: 'trash', ids: [id] })).failed[0].error, 'live')
  assert.deepEqual(w.archivedSessionIds, [])
  assert.deepEqual(w.pinnedSessionIds, [id])
  assert.equal(await fs.readFile(file(id), 'utf8'), 'abc')
  assert.equal(await run({ action: 'count' }), 0)
})

test('workspace actions and restore preserve an existing archive', async (t) => {
  const {
    run,
    w,
    ids: [id],
  } = await fixture(t)
  for (const action of ['unpin', 'pin', 'archive', 'unarchive', 'archive', 'trash', 'restore']) {
    assert.deepEqual((await run({ action, ids: [id] })).done, [id])
  }
  assert.deepEqual(w.archivedSessionIds, [id])
  assert.deepEqual(w.pinnedSessionIds, [])
})

test('a stale deleted ledger row is reported, not fatal', async (t) => {
  const { run, dir, ids } = await fixture(t)
  const ledger = path.join(dir, 'ledger.json')
  const data = JSON.parse(await fs.readFile(ledger, 'utf8'))
  data.sessions[ids[0]].state = 'deleted'
  await fs.writeFile(ledger, JSON.stringify(data))
  const scan = await run({ action: 'scan' })
  assert.equal(scan.summary.conflicts, 1)
  assert.ok(scan.rows.some((r) => r.id === ids[1]))
})

test('vanished sessions become lost tombstones and keep their metrics', async (t) => {
  const { run, ids, file } = await fixture(t)
  await fs.rm(file(ids[2]))
  const scan = await run({ action: 'scan' })
  const row = scan.rows.find((r) => r.id === ids[2])
  assert.equal(row.state, 'lost')
  assert.ok(row.tokensIn > 0)
  assert.equal(scan.summary.lost, 1)
})

test('the observed persistence location overrides a guessed root', async (t) => {
  const { ctx, dir, ids } = await fixture(t)
  const run = createManager(ctx, { ledgerPath: path.join(dir, 'adopted.json') })
  const scan = await run({ action: 'scan' })
  assert.equal(scan.summary.disk, 9)
  assert.deepEqual(await run({ action: 'trash', ids: [ids[0]] }), { done: [ids[0]], failed: [] })
})

test('a mounted idle session is not running and may be trashed with a free writer', async (t) => {
  const {
    run,
    ids: [id],
    mounted,
    agents,
    stats,
  } = await fixture(t)
  mounted.push({ header: { id } })
  agents.set(id, { id, status: 'idle' })
  const reads = stats.reads
  for (const action of ['list', 'scan', 'preview']) {
    const response = await run({ action, ids: [id] })
    const row = (response.rows ?? response).find((r) => r.id === id)
    assert.equal(row.live, false)
    assert.equal(row.stale, false)
  }
  assert.equal(stats.reads, reads)
  assert.deepEqual(await run({ action: 'trash', ids: [id] }), { done: [id], failed: [] })
  assert.equal(stats.closes, 1)
})

test('turn status follows the agent across transitions without mounting changes', async (t) => {
  const {
    run,
    ids: [id],
    mounted,
    agents,
    stats,
  } = await fixture(t)
  mounted.push({ header: { id } })
  const agent = { id, status: 'running' }
  agents.set(id, agent)
  assert.deepEqual(await run({ action: 'running' }), [id])
  assert.equal((await run({ action: 'scan' })).rows.find((r) => r.id === id).live, true)
  const reads = stats.reads
  agent.status = 'idle'
  assert.deepEqual(await run({ action: 'running' }), [])
  assert.equal((await run({ action: 'list' })).rows.find((r) => r.id === id).live, false)
  assert.equal(stats.reads, reads)
  await run({ action: 'scan' })
  await run({ action: 'scan' })
  assert.equal(stats.reads, reads + 1)
  agent.status = 'running'
  assert.equal((await run({ action: 'trash', ids: [id] })).failed[0].error, 'live')
  assert.equal(stats.closes, 0)
})

test('an idle agent with a held write lock is protected and gets a distinct reason', async (t) => {
  const {
    run,
    ids: [id],
    mounted,
    agents,
    p,
    file,
    w,
  } = await fixture(t)
  mounted.push({ header: { id } })
  agents.set(id, { id, status: 'idle' })
  p.open = async () => {
    throw Object.assign(new Error('owned'), { name: 'SessionAlreadyOwnedError' })
  }
  assert.equal((await run({ action: 'trash', ids: [id] })).failed[0].error, 'idleLocked')
  assert.deepEqual(w.archivedSessionIds, [])
  assert.equal(await fs.readFile(file(id), 'utf8'), 'abc')
})

async function emptyFixture(t) {
  const f = await fixture(t)
  const folder = (id, project = 'project') => path.join(f.config.root, project, id)
  const create = async (id, project) => {
    const dir = folder(id, project)
    await fs.mkdir(dir, { recursive: true })
    return dir
  }
  const preview = () => f.run({ action: 'previewEmpty' })
  const clean = (token) => f.run({ action: 'cleanEmpty', token, confirmed: true })
  return { ...f, folder, create, preview, clean }
}

test('cleanup requires a matching one-time confirmation, preserves parents and audits each leaf', async (t) => {
  const { run, dir, folder, create, preview, clean, config } = await emptyFixture(t)
  const a = await create('session-shell')
  const b = await create('session-shell', 'second')
  const ledger = await fs.readFile(config.ledgerPath, 'utf8')
  const { count, token } = await preview()
  assert.equal(count, 2)
  await assert.rejects(run({ action: 'cleanEmpty', token }), /confirm/)
  await assert.rejects(clean('forged'), /expired/)
  assert.deepEqual(await fs.readdir(a), [])
  const later = await create('session-created-after-preview')
  assert.deepEqual(await clean(token), { removed: 2, skipped: 0, failed: 0 })
  await assert.rejects(clean(token), /expired/)
  for (const leaf of [a, b]) await assert.rejects(fs.stat(leaf), { code: 'ENOENT' })
  assert.deepEqual(await fs.readdir(path.dirname(b)), [])
  assert.deepEqual(await fs.readdir(later), [])
  assert.deepEqual(await fs.readdir(folder('empty')), [])
  assert.equal(await fs.readFile(config.ledgerPath, 'utf8'), ledger)
  const audit = (await fs.readFile(path.join(dir, 'audit.jsonl'), 'utf8'))
    .trim()
    .split('\n')
    .map(JSON.parse)
  assert.deepEqual(
    audit.map((r) => r.outcome),
    ['start', 'removed', 'removed'],
  )
  assert.ok(audit.every((r) => r.action === 'cleanEmpty' && r.ok && r.at && r.bytes === 0))
  assert.deepEqual(
    audit
      .slice(1)
      .map((r) => r.project)
      .sort(),
    ['project', 'second'],
  )
})

test('zero-byte files, hidden entries, subdirectories, indexed paths, mounts and workspace refs are protected', async (t) => {
  const { p, create, preview, mounted, agents, w } = await emptyFixture(t)
  const hidden = await create('session-hidden')
  await fs.writeFile(path.join(hidden, '.keep'), '')
  const zero = await create('session-zero')
  await fs.writeFile(path.join(zero, 'session.v4.jsonl.zstd'), '')
  await fs.mkdir(path.join(await create('session-nested'), 'sub'))
  const location = await create('session-by-location')
  for (const id of ['session-by-id', 'session-mount', 'session-idle', 'session-archived', 'session-stat'])
    await create(id)
  const list = p.list.bind(p)
  p.list = async () => [
    ...(await list()),
    { header: { id: 'session-by-id' } },
    { header: { id: 'other' }, location: { kind: 'jsonl', path: path.join(location, 'log') } },
  ]
  const stat = p.stat
  p.stat = async (id) => (id === 'session-stat' ? { header: { id } } : stat(id))
  mounted.push({ header: { id: 'session-mount' } })
  agents.set('session-idle', { id: 'session-idle', status: 'idle' })
  w.archivedSessionIds.push('session-archived')
  assert.deepEqual(await preview(), { count: 0 })
})

test('post-confirmation rechecks skip newly occupied, mounted, indexed, or replaced leaves', async (t) => {
  const { create, preview, clean, mounted, p, dir } = await emptyFixture(t)
  const ids = ['session-file', 'session-mounted', 'session-indexed', 'session-replaced', 'session-free']
  const paths = await Promise.all(ids.map((id) => create(id)))
  const { count, token } = await preview()
  assert.equal(count, 5)
  await fs.writeFile(path.join(paths[0], 'new'), '')
  mounted.push({ id: ids[1] })
  const list = p.list.bind(p)
  p.list = async () => [...(await list()), { header: { id: ids[2] } }]
  await fs.rename(paths[3], path.join(dir, 'old'))
  await fs.mkdir(paths[3])
  assert.deepEqual(await clean(token), { removed: 1, skipped: 4, failed: 0 })
  for (const leaf of paths.slice(0, 4)) assert.ok((await fs.lstat(leaf)).isDirectory())
  assert.deepEqual(await fs.readdir(paths[0]), ['new'])
  const audit = await fs.readFile(path.join(dir, 'audit.jsonl'), 'utf8')
  for (const reason of ['mounted', 'indexed', 'notEmpty', 'changed']) assert.ok(audit.includes(reason))
})

test('links are ignored and a parent replaced by a link cannot redirect cleanup', async (t) => {
  const { preview, clean, dir, create, folder } = await emptyFixture(t)
  const outside = path.join(dir, 'outside')
  await fs.mkdir(outside)
  const leaf = await create('session-target', 'other')
  const kind = process.platform === 'win32' ? 'junction' : 'dir'
  try {
    await fs.symlink(outside, folder('session-linked'), kind)
  } catch (error) {
    if (error.code !== 'EPERM') throw error
    t.diagnostic('Junction creation denied, simulating a linked parent via lstatSync')
    const { token } = await preview()
    const lstat = syncFs.lstatSync
    t.mock.method(syncFs, 'lstatSync', (dir, opts) =>
      dir === path.dirname(leaf)
        ? { isDirectory: () => false, isSymbolicLink: () => true }
        : lstat(dir, opts),
    )
    assert.deepEqual(await clean(token), { removed: 0, skipped: 1, failed: 0 })
    assert.deepEqual(await fs.readdir(leaf), [])
    return
  }
  const { count, token } = await preview()
  assert.equal(count, 1)
  const parent = path.dirname(leaf)
  await fs.rename(parent, path.join(outside, 'original'))
  await fs.symlink(path.join(outside, 'original'), parent, kind)
  assert.deepEqual(await clean(token), { removed: 0, skipped: 1, failed: 0 })
  assert.deepEqual(await fs.readdir(leaf), [])
  // Windows reports a junction as a directory, not a symbolic link, so assert
  // the link still resolves to its original target instead of its type.
  assert.equal(await fs.realpath(folder('session-linked')), await fs.realpath(outside))
  // Remove the junctions before teardown: recursive rm cannot empty a link target.
  await fs.rmdir(folder('session-linked'))
  await fs.rmdir(parent)
})

test('index and audit errors fail closed before removal', async (t) => {
  const { create, preview, clean, p, dir } = await emptyFixture(t)
  const leaf = await create('session-protected')
  const { token } = await preview()
  const list = p.list
  p.list = async () => {
    throw Error('index unavailable')
  }
  await assert.rejects(clean(token), /index unavailable/)
  p.list = list
  const audit = path.join(dir, 'audit.jsonl')
  assert.match(await fs.readFile(audit, 'utf8'), /"outcome":"aborted"/)
  await fs.rename(audit, path.join(dir, 'previous-audit.jsonl'))
  await fs.mkdir(audit)
  await assert.rejects(clean((await preview()).token))
  assert.deepEqual(await fs.readdir(leaf), [])
})

test('a late file and a failed stat never trigger recursive deletion or block another leaf', async (t) => {
  const { create, preview, clean, p, dir } = await emptyFixture(t)
  const occupied = await create('session-race')
  const unavailable = await create('session-unavailable')
  await create('session-eligible')
  const { token } = await preview()
  const stat = p.stat
  p.stat = async (id) => {
    if (id === 'session-unavailable') throw Object.assign(Error('read failed'), { code: 'EACCES' })
    return stat(id)
  }
  const remove = syncFs.rmdirSync
  t.mock.method(syncFs, 'rmdirSync', (leaf, options) => {
    assert.equal(options, undefined)
    if (leaf === occupied) syncFs.writeFileSync(path.join(leaf, 'arrived'), 'keep')
    return remove(leaf)
  })
  assert.deepEqual(await clean(token), { removed: 1, skipped: 1, failed: 1 })
  assert.equal(await fs.readFile(path.join(occupied, 'arrived'), 'utf8'), 'keep')
  assert.deepEqual(await fs.readdir(unavailable), [])
  const audit = await fs.readFile(path.join(dir, 'audit.jsonl'), 'utf8')
  assert.match(audit, /"ok":false,"error":"EACCES"/)
})

test('cleanup aborts when the persistence root no longer matches the preview', async (t) => {
  const { create, preview, clean, snaps, ids, dir } = await emptyFixture(t)
  const leaf = await create('session-keep')
  const { token } = await preview()
  snaps.get(ids[0]).location.path = path.join(dir, 'different', 'project', ids[0], 'log')
  await assert.rejects(clean(token), /unsafePath/)
  assert.deepEqual(await fs.readdir(leaf), [])
})

test('warm refresh enumerates once, skips ledger writes and aggregates indexed usage', async (t) => {
  const { run, scan, p, config, stats } = await fixture(t)
  const list = p.list.bind(p)
  let calls = 0
  p.list = () => { calls++; return list() }
  const before = await fs.stat(config.ledgerPath, { bigint: true })
  const result = await run({ action: 'scan' })
  const after = await fs.stat(config.ledgerPath, { bigint: true })
  assert.equal(calls, 1)
  assert.equal(stats.reads, 3)
  assert.equal(after.ino, before.ino)
  assert.equal(after.mtimeNs, before.mtimeNs)
  assert.deepEqual(result.summary.insights, scan.summary.insights)
  assert.deepEqual(result.summary.insights.models, [['demo', 39]])
  assert.deepEqual(result.summary.insights.projects, [['project', 39]])
  assert.deepEqual(Object.values(result.summary.insights.days), [39])
  assert.equal(result.rows[0].breakdown, undefined)
})

test('search does not block activity, supports abort and rejects looping cursors', async (t) => {
  const { ctx, run } = await fixture(t)
  const controller = new AbortController()
  const gate = Promise.withResolvers()
  ctx.sessionQuery.searchSessions = (_, { signal }) => {
    assert.equal(signal, controller.signal)
    return gate.promise
  }
  const input = { action: 'search', query: 'word' }
  const pending = run(input, controller.signal)
  try {
    const status = await Promise.race([run({ action: 'running' }), new Promise((r) => setTimeout(r, 150, null))])
    assert.deepEqual(status, [])
  } finally {
    controller.abort()
    gate.resolve({ items: [], nextCursor: 'more' })
  }
  await assert.rejects(pending, { name: 'AbortError' })
  ctx.sessionQuery.searchSessions = () => ({ items: [], nextCursor: 'repeat' })
  await assert.rejects(run(input), /invalid/)
})

test('non-file sessions stay readable and cannot be moved', async (t) => {
  const { ids, snaps, run, file } = await fixture(t)
  const id = ids[0]
  snaps.get(id).location = { kind: 'sqlite', path: 'database.db' }
  const result = await run({ action: 'scan' })
  assert.equal(result.rows[0].fileBacked, false)
  assert.deepEqual(await run({ action: 'detail', ids: [id] }), ['hello'])
  assert.equal((await run({ action: 'trash', ids: [id] })).failed[0].error, 'unsafePath')
  assert.equal(await fs.readFile(file(id), 'utf8'), 'abc')
})

test('agent changes wake activity requests without waiting for the polling timeout', async (t) => {
  const { ctx, config, agents, ids } = await fixture(t)
  const handlers = {}
  let route
  ctx.on = (event, callback) => { handlers[event] = callback }
  ctx.connection = { fetch: { register: (r) => (route = r) } }
  ctx.effect = (f) => f()
  apply(ctx, config)
  const post = async (since) => (await (await route.fetch(new Request('http://localhost' + route.path, {
    method: 'POST', headers: { 'x-session-manager': '1' }, body: JSON.stringify({ action: 'activity', since }),
  }))).json()).value
  const first = await post()
  const next = post(first.revision)
  await new Promise((r) => setImmediate(r))
  agents.set(ids[0], { id: ids[0], status: 'running' })
  handlers['agent/status']()
  assert.deepEqual(await next, { revision: 1, ids: [ids[0]] })
})

test('project ZIP contains compressed Markdown with unique safe UTF-8 paths', async (t) => {
  const { inflateRawSync, crc32 } = await import('node:zlib')
  const { ids, run } = await fixture(t)
  const zip = Buffer.from(await run({ action: 'export', ids, format: 'zip' }), 'base64')
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50)
  assert.equal(zip.readUInt16LE(zip.length - 12), 3)
  let offset = 0
  for (const id of ids) {
    assert.equal(zip.readUInt32LE(offset), 0x04034b50)
    const start = offset + 30 + zip.readUInt16LE(offset + 26)
    const end = start + zip.readUInt32LE(offset + 18)
    const name = zip.toString('utf8', offset + 30, start)
    assert.equal(name.split('/').length, 2)
    assert.ok(name.endsWith('.md'))
    const raw = inflateRawSync(zip.subarray(start, end))
    assert.equal(crc32(raw), zip.readUInt32LE(offset + 14))
    assert.ok(raw.toString().includes(id))
    offset = end
  }
  assert.equal(offset, zip.readUInt32LE(zip.length - 6))
})

test('a backend change after acquiring a writer cancels the move', async (t) => {
  const { ids, snaps, p, run, file } = await fixture(t)
  const id = ids[1]
  p.open = () => ({ close() { snaps.get(id).location.kind = 'sqlite' } })
  const result = await run({ action: 'trash', ids: [id] })
  assert.equal(result.failed[0].error, 'changed')
  assert.equal(await fs.readFile(file(id), 'utf8'), 'abc')
})

test('unrecognized agent and storage states block trash before opening a writer', async t => {
  const { run, ids, agents, snaps, p } = await fixture(t)
  agents.set(ids[0], { id: ids[0], status: 'transitioning' })
  snaps.get(ids[1]).formatStatus = 'future'
  snaps.get(ids[2]).formatStatus = 'migration-required'
  let opened = false
  p.open = async () => { opened = true }
  const result = await run({ action: 'trash', ids })
  assert.deepEqual(result.failed.map(f => f.error), ['live', 'unsafePath', 'unsafePath'])
  assert.equal(opened, false)
})
