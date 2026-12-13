import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { check, stat } from './storage.js'

// Only recognisable DSH session leaves, never a project or an arbitrary empty folder.
const sessionName = /^(?:session-[a-z0-9_-]+|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i
const key = (s) => s.toLowerCase()

function protectedIds(ctx, root, snapshots) {
  const ids = new Set()
  for (const { header, location } of snapshots) {
    ids.add(key(header.id))
    if (location?.path) {
      // Refuse to clean a stale default root after a persistence backend change.
      const leaf = path.dirname(location.path)
      check(
        location.kind === 'jsonl' &&
          path.isAbsolute(location.path) &&
          path.relative(root, path.dirname(path.dirname(leaf))) === '',
        'unsafePath',
      )
      ids.add(key(path.basename(leaf)))
    }
  }
  const w = ctx.workspaceRegistry
  for (const project of w.list()) for (const id of project.sessionIds) ids.add(key(id))
  for (const id of [...w.archivedSessionIds, ...w.pinnedSessionIds]) ids.add(key(id))
  return ids
}

// Unlike the "running" badge, even an idle mount must protect its directory.
function mounted(ctx, id) {
  return (
    ctx.sessions.list().some((s) => key(s.header?.id ?? s.id) === key(id)) ||
    ctx.agents.list().some((a) => key(a.id) === key(id))
  )
}

function identity(info) {
  return [info.dev, info.ino, info.birthtimeNs].join(':')
}

async function preview(ctx, root, snapshots) {
  const protectedSet = protectedIds(ctx, root, snapshots)
  const candidates = []
  if (!(await stat(root))) return candidates
  check(path.relative(root, await fs.promises.realpath(root)) === '')
  const directories = (dir) => fs.promises.readdir(dir, { withFileTypes: true })
  for (const project of await directories(root)) {
    if (!project.isDirectory()) continue
    const parent = path.join(root, project.name)
    for (const entry of await directories(parent)) {
      const id = entry.name
      if (!entry.isDirectory() || !sessionName.test(id) || protectedSet.has(key(id)) || mounted(ctx, id))
        continue
      const folder = path.join(parent, id)
      try {
        const info = await fs.promises.lstat(folder, { bigint: true })
        if (!info.isDirectory() || (await fs.promises.readdir(folder)).length) continue
        if (await ctx.sessionPersistence.stat(id)) continue
        candidates.push({ id, project: project.name, identity: identity(info) })
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
  }
  return candidates
}

// No await between final mount/identity checks and the non-recursive OS operation.
function removeIfEmpty(ctx, root, item) {
  const { id, project } = item
  const parent = path.join(root, project)
  const folder = path.join(parent, id)
  if (path.dirname(parent) !== root || path.dirname(folder) !== parent) return 'unsafePath'
  if (mounted(ctx, id)) return 'mounted'
  for (const dir of [root, parent, folder]) {
    const info = fs.lstatSync(dir, { bigint: true })
    if (!info.isDirectory() || info.isSymbolicLink()) return 'unsafePath'
    if (dir === folder && identity(info) !== item.identity) return 'changed'
  }
  if (path.relative(folder, fs.realpathSync.native(folder)) !== '') return 'unsafePath'
  if (fs.readdirSync(folder).length) return 'notEmpty'
  fs.rmdirSync(folder)
}

export function emptyCleanup(ctx, store) {
  // The browser can confirm an existing preview, never supply paths or expand its scope.
  let plan
  return async ({ action, confirmed, token }) => {
    const p = ctx.sessionPersistence
    if (action === 'previewEmpty') {
      plan = undefined
      const root = store.root
      const items = await preview(ctx, root, await p.list())
      if (!items.length) return { count: 0 }
      plan = { root, items, token: randomUUID(), expires: Date.now() + 300000 }
      return { count: items.length, token: plan.token }
    }
    check(action === 'cleanEmpty' && confirmed === true, 'confirm')
    check(plan && token === plan.token && Date.now() < plan.expires && store.root === plan.root, 'expired')
    const { root, items } = plan
    plan = undefined
    const result = { removed: 0, skipped: 0, failed: 0 }
    // Fail before deleting anything if the audit destination cannot be written.
    await store.log(action, null, 0, undefined, { batch: token, outcome: 'start', count: items.length })
    let protectedSet
    try {
      protectedSet = protectedIds(ctx, root, await p.list())
    } catch (error) {
      await store.log(action, null, 0, error.message, { batch: token, outcome: 'aborted' })
      throw error
    }
    for (const item of items) {
      const { id, project } = item
      let reason, outcome
      try {
        if (mounted(ctx, id)) reason = 'mounted'
        else if (protectedSet.has(key(id)) || (await p.stat(id))) reason = 'indexed'
        else reason = removeIfEmpty(ctx, root, item)
        outcome = reason ? 'skipped' : 'removed'
      } catch (error) {
        reason = error.code || error.name
        outcome = ['ENOENT', 'ENOTEMPTY', 'EEXIST', 'ENOTDIR'].includes(reason) ? 'skipped' : 'failed'
      }
      result[outcome]++
      await store.log(action, id, 0, outcome === 'failed' ? reason : undefined, {
        batch: token,
        project,
        outcome,
        reason,
      })
    }
    return result
  }
}
