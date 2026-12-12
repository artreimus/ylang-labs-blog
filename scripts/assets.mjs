import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import storage from '../data/media.js'
import { inventory, publish, pull } from './media.mjs'

const mode = process.argv[2]
const {
  values: { slug, strict },
} = parseArgs({
  args: process.argv.slice(3),
  options: { slug: { type: 'string' }, strict: { type: 'boolean' } },
})
if (slug !== undefined && !/^[\w-]+$/.test(slug)) throw new Error('Expected a single slug')
const target = 'data/media-manifest.json'
const root = process.cwd()
const { manifest } = storage

if (mode === '--pull') {
  console.log(
    'Downloaded and verified',
    await pull(root, manifest, slug),
    'files. Existing files preserved.'
  )
} else if (mode === '--check' || mode === '--build' || mode === '--sync') {
  if (mode === '--sync' && !slug) throw new Error('Public uploads require --slug <slug>')
  const files = inventory(root, manifest, slug)
  const changed = files.filter((file) => file.changed)
  console.log(files.length, 'references,', changed.length, 'local changes')
  for (const file of changed) console.log(file.path)
  if (changed.length && (strict || (mode === '--build' && process.env.VERCEL === '1'))) {
    throw new Error('Sync reviewed media and commit the updated manifest before deployment.')
  }
  if (mode === '--sync' && changed.length) {
    const before = readFileSync(target, 'utf8')
    const { manifest: updates, uploaded } = await publish(changed, await import('@vercel/blob'))
    if (readFileSync(target, 'utf8') !== before)
      throw new Error('Manifest changed during sync. Retry.')
    const sorted = Object.entries({ ...manifest, ...updates }).sort(([a], [b]) => (a < b ? -1 : 1))
    const temp = target + '.' + process.pid + '.tmp'
    writeFileSync(temp, JSON.stringify(Object.fromEntries(sorted), null, 2) + '\n', { flag: 'wx' })
    renameSync(temp, target)
    console.log('Uploaded', uploaded, 'new objects. Review', target)
  }
} else {
  throw new Error('Expected --check, --sync, --pull or --build')
}
