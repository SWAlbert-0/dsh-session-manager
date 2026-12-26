import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

export function check(ok, code = 'unsafePath') {
  if (!ok) throw Error(code)
}
// Require the same physical layout at preview, lease release and commit.
export function movable(snapshot) {
  const location = snapshot?.location
  const file = location?.path
  // Older snapshots omit formatStatus. Unknown formats stay view-only.
  return location?.kind === 'jsonl' &&
    (snapshot.formatStatus === undefined || snapshot.formatStatus === 'current') &&
    typeof file === 'string' && path.isAbsolute(file) &&
    path.basename(path.dirname(file)) === snapshot.header?.id &&
    /^session(?:\.v\d+)?\.jsonl(?:\.zstd)?$/.test(path.basename(file))
}

export async function stat(file) {
  try {
    return await fs.lstat(file)
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
  }
}
export async function atomic(file, data) {
  const tmp = file + '.' + randomUUID() + '.tmp'
  await fs.mkdir(path.dirname(file), { recursive: true })
  try {
    await fs.writeFile(tmp, JSON.stringify(data), { flag: 'wx', mode: 0o600, flush: true })
    await fs.rename(tmp, file)
  } finally {
    await fs.rm(tmp, { force: true })
  }
}
async function directory(dir) {
  check((await stat(dir))?.isDirectory() && path.relative(dir, await fs.realpath(dir)) === '')
}
export async function inventory(root) {
  let disk = 0
  const folders = []
  async function walk(dir, level) {
    let size = 0
    for (const f of await fs.readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, f.name)
      if (f.isDirectory()) {
        const bytes = await walk(file, level + 1)
        size += bytes
        if (level === 1)
          folders.push({
            id: f.name,
            folder: file,
            sizeBytes: bytes,
            empty: !(await fs.readdir(file)).length,
          })
      } else if (f.isFile()) size += (await stat(file))?.size ?? 0
    }
    return size
  }
  if (await stat(root)) {
    await directory(root)
    disk = await walk(root, 0)
  }
  return { disk, folders }
}

export class Store {
  constructor(ctx, { root, ledgerPath, cache }) {
    this.ctx = ctx
    this.root = root
    this.trash = path.join(path.dirname(root), 'session-trash')
    this.cache = cache
    this.file = ledgerPath
    this.audit = path.join(path.dirname(ledgerPath), 'audit.jsonl')
    this.rootAdopted = false
  }
  // The persistence snapshot is the authority on where sessions live; a
  // configured or defaulted root only seeds the first scan.
  adoptRoot(root) {
    if (this.root !== root) {
      this.root = root
      this.trash = path.join(path.dirname(root), 'session-trash')
    }
    this.rootAdopted = true
  }
  async load() {
    const data = (await stat(this.file))
      ? JSON.parse(await fs.readFile(this.file, 'utf8'))
      : { version: 1, sessions: {} }
    check(data.version === 1 && data.sessions, 'ledgerError')
    this.rows = Object.assign(Object.create(null), data.sessions)
    for (const row of Object.values(this.rows)) if (row.pending) await this.finish(row)
  }
  save() {
    return atomic(this.file, { version: 1, sessions: this.rows })
  }
  async log(action, id, bytes, error, details = {}) {
    await fs.mkdir(path.dirname(this.audit), { recursive: true })
    await fs.appendFile(
      this.audit,
      JSON.stringify({ at: Date.now(), action, ids: id ? [id] : [], bytes, ok: !error, error, ...details }) + '\n',
      { mode: 0o600 },
    )
  }
  running(id) {
    // Match DSH's workspace/session-activity turn provider, including approval waits.
    const agent = this.ctx.agents.get(id)
    return agent != null && agent.status !== 'idle'
  }
  async paths(row) {
    const { id, originalPath: src } = row
    check(
      /^[a-zA-Z0-9_-]+$/.test(id) &&
        path.basename(src) === id &&
        path.dirname(path.dirname(src)) === this.root,
    )
    await directory(this.root)
    if (await stat(path.dirname(src))) await directory(path.dirname(src))
    await fs.mkdir(this.trash, { recursive: true })
    await directory(this.trash)
    const bin = path.join(this.trash, id)
    if (await stat(bin)) await directory(bin)
    return { src, bin, manifest: path.join(bin, 'manifest.json'), payload: path.join(bin, 'session') }
  }
  async reinstate(row) {
    const w = this.ctx.workspaceRegistry
    if (!row.wasArchived && w.archivedSessionIds.includes(row.id)) await w.unarchiveSession(row.id)
    if (row.pinned && !w.pinnedSessionIds.includes(row.id)) await w.pinSession(row.id)
  }
  // The durable intent and the location of the payload determine the commit point.
  async finish(row) {
    const { bin, payload, src, manifest } = await this.paths(row)
    const present = await stat(payload)
    if (present) await directory(payload)
    if (row.pending === 'purge') {
      if (present) await fs.rm(payload, { recursive: true })
      row.purgedAt = Date.now()
      delete row.originalPath
      delete row.wasArchived
      delete row.pinned
    } else if (present) {
      row.state = 'deleted'
      row.live = false
      const cacheFile = path.join(this.cache, row.id + '.json')
      if (await stat(cacheFile)) {
        await directory(this.cache)
        await fs.unlink(cacheFile)
      }
    } else {
      await directory(src)
      await this.reinstate(row)
      row.state = row.wasArchived ? 'archived' : 'active'
      delete row.deletedAt
      delete row.originalPath
      delete row.wasArchived
    }
    if (!present || row.purgedAt) {
      await fs.rm(manifest, { force: true })
      if (await stat(bin)) await fs.rmdir(bin)
    }
    delete row.pending
    await this.save()
  }
  async move(row, action) {
    const { sessionPersistence: p, workspaceRegistry: w } = this.ctx
    const { id } = row
    check(!this.running(id), 'live')
    if (action === 'trash') {
      check(row.state !== 'deleted' && !row.stale, 'missing')
      const snap = await p.stat(id)
      check(movable(snap), 'unsafePath')
      const file = snap.location.path
      const originalPath = path.dirname(file)
      const { src, bin, payload, manifest } = await this.paths({ ...row, originalPath })
      await directory(src)
      check((await stat(file))?.isFile())
      check(!(await stat(bin)), 'conflict')
      let handle
      try {
        handle = await p.open(id, 'write')
      } catch (error) {
        check(!this.running(id), 'live')
        if (error.name === 'SessionAlreadyOwnedError' && this.ctx.agents.get(id)?.status === 'idle')
          throw Error('idleLocked')
        throw Error('busy')
      }
      await handle.close()
      check(!this.running(id), 'live')
      const current = await p.stat(id)
      check(movable(current) && current.location.path === file && current.revision === row.revision, 'changed')
      Object.assign(row, {
        pending: action,
        originalPath,
        deletedAt: Date.now(),
        wasArchived: w.archivedSessionIds.includes(id),
        pinned: w.pinnedSessionIds.includes(id),
      })
      // Acquire the unique destination before recording an intent to manage it.
      await fs.mkdir(bin)
      try {
        await this.save()
      } catch (error) {
        await fs.rmdir(bin)
        throw error
      }
      try {
        await atomic(manifest, { ...row, locationKind: 'jsonl' })
        if (!row.wasArchived && !row.orphan) await w.archiveSession(id)
        check(!this.running(id), 'live')
        const latest = await p.stat(id)
        check(movable(latest) && latest.location.path === file && latest.revision === row.revision, 'changed')
        check(!this.running(id), 'live')
        await fs.rename(src, payload)
      } finally {
        await this.finish(row)
      }
    } else {
      check(row.state === 'deleted' && !row.purgedAt, 'missing')
      const { src, payload, manifest } = await this.paths(row)
      await directory(payload)
      const meta = JSON.parse(await fs.readFile(manifest, 'utf8'))
      check(meta.id === id && meta.originalPath === src && meta.deletedAt === row.deletedAt, 'conflict')
      if (action === 'restore') {
        check(!(await stat(src)) && !(await p.stat(id)), 'conflict')
        await fs.mkdir(path.dirname(src), { recursive: true })
        await directory(path.dirname(src))
      }
      row.pending = action
      await this.save()
      try {
        if (action === 'restore') await fs.rename(payload, src)
      } finally {
        await this.finish(row)
      }
    }
  }
}
