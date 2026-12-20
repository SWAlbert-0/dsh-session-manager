import { crc32, deflateRaw } from 'node:zlib'
import { promisify } from 'node:util'
import { exportContent } from './shared.js'

const compress = promisify(deflateRaw)

// Single-volume ZIP32, UTF-8 paths, deflate. Prefixes avoid device names and collisions.
function label(value) {
  return String(value || 'Sessions').replace(/[^\p{L}\p{N}_ -]/gu, '_').slice(0, 50).trim() || 'Sessions'
}

export async function projectZip(records) {
  const projects = new Map(), files = [], directory = []
  let offset = 0, bytes = 0
  let count = 0
  for await (const record of records) {
    const i = count++
    if (count >= 65535) throw Error('tooLarge')
    const { row } = record
    const key = row.workspaceId || row.cwd || row.project
    if (!projects.has(key)) projects.set(key, (projects.size + 1) + '-' + label(row.project))
    const name = Buffer.from(projects.get(key) + '/' + (i + 1) + '-' + label(row.title) + '.md')
    const data = Buffer.from(exportContent([record], 'md'))
    bytes += data.length
    if (bytes > 64 * 1024 * 1024) throw Error('tooLarge')
    const packed = await compress(data, { level: 3 })
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt16LE(33, 12)
    local.writeUInt32LE(crc32(data), 14)
    local.writeUInt32LE(packed.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50)
    entry.writeUInt16LE(20, 4)
    local.copy(entry, 6, 4)
    entry.writeUInt32LE(offset, 42)
    directory.push(entry, name)
    files.push(local, name, packed)
    offset += local.length + name.length + packed.length
  }
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(count, 8)
  end.writeUInt16LE(count, 10)
  end.writeUInt32LE(directory.reduce((sum, part) => sum + part.length, 0), 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...files, ...directory, end]).toString('base64')
}
