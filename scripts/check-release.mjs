import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = (file) => fs.readFileSync(file, 'utf8')
const pkg = JSON.parse(read('package.json'))
assert.equal(pkg.engines.dsh, '>=0.2.2-rc.5 <0.3.0 || 0.3.0-rc.1')
assert(read(pkg.dsh.bundle.patch).includes(pkg.name))
assert(read(pkg.exports['./client']).includes(pkg.name))
const files = new Set([
  'package.json',
  ...pkg.files
    .flatMap((pattern) =>
      fs
        .globSync(pattern)
        .flatMap((file) => (fs.statSync(file).isDirectory() ? fs.globSync(file + '/**/*') : [file])),
    )
    .map((f) => f.replaceAll('\\', '/')),
])
function included(file) {
  assert(files.has(path.posix.normalize(file)), file)
  return read(file)
}
for (const file of Object.values(pkg.exports)) if (!file.includes('*')) included(file)
for (const file of ['README.md', 'README.en.md', 'LICENSE', 'docs/desktop.png', 'docs/english.png', pkg.dsh.bundle.patch]) included(file)
for (const lang of ['en', 'zh']) {
  const { meta } = JSON.parse(included('locale/' + lang + '.json'))
  assert(meta.title && meta.description && meta.detail)
  const image = included(meta.detail)
    .trim()
    .match(/^!\[[^\]]+\]\(([^)]+)\)$/)
  assert(image)
  const svg = included(path.posix.join(path.posix.dirname(meta.detail), image[1]))
  assert(svg.includes('viewBox="0 0 640 300"'))
  assert(!/<(text|script|foreignObject|image)\b|href=/i.test(svg))
}
assert(fs.statSync('icon.svg').size <= 256 * 1024)
for (const file of files) if (file.endsWith('.js')) execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' })
console.log('Release checks passed:', files.size, 'files')
