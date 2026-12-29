import { readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import storage from '../data/media.js'
import { inventory, pull, validateDelivery } from './media.mjs'
import { encode } from './encode-media.mjs'

const mode = process.argv[2]
const {
  values: { slug, strict, from, site },
} = parseArgs({
  args: process.argv.slice(3),
  options: {
    slug: { type: 'string' },
    strict: { type: 'boolean' },
    from: { type: 'string' },
    site: { type: 'boolean' },
  },
})
if (slug !== undefined && (!/^[\w-]+$/.test(slug) || site))
  throw new Error('Expected a single slug or --site')
const target = 'data/media-manifest.json'
const root = process.cwd()
const { manifest } = storage

if (mode === '--pull') {
  if (site) throw new Error('Site image sources are already in Git')
  console.log(
    'Restored and verified',
    pull(root, manifest, slug, from),
    'files. Existing files preserved.'
  )
} else if (mode === '--check' || mode === '--build' || mode === '--sync') {
  if (mode === '--sync' && !slug && !site) throw new Error('Choose --slug <slug> or --site')
  const before = readFileSync(target, 'utf8')
  const files = inventory(root, manifest, slug, site)
  const changed = files.filter((file) => file.changed)
  console.log(files.length, 'references,', changed.length, 'local changes')
  for (const file of changed) console.log(file.path)
  if (changed.length && (strict || mode === '--build')) {
    throw new Error(
      'Run assets:sync on the reviewed sources and commit the manifest and delivery files.'
    )
  }
  if (mode === '--sync' && changed.length) {
    const updates = { ...manifest }
    for (const file of changed) {
      file.entry = await encode(root, file)
      updates[file.path] = file.entry
    }
    validateDelivery(root, files)
    if (readFileSync(target, 'utf8') !== before)
      throw new Error('Manifest changed during sync. Retry.')
    const sorted = Object.entries(updates).sort(([a], [b]) => (a < b ? -1 : 1))
    const temp = target + '.' + process.pid + '.tmp'
    writeFileSync(temp, JSON.stringify(Object.fromEntries(sorted), null, 2) + '\n', { flag: 'wx' })
    renameSync(temp, target)
    console.log('Generated local delivery files. Review public/media/ and', target)
  } else {
    const outputs = validateDelivery(
      root,
      files.filter((file) => !file.changed)
    )
    let images = 0
    let videos = 0
    for (const [url, size] of outputs) {
      if (url.endsWith('.webp') || url.endsWith('.jpg')) images += size
      else videos += size
    }
    console.log(outputs.size, 'verified files,', images, 'image bytes,', videos, 'video bytes')
    if (!slug && !site && (strict || mode === '--build')) {
      if (images >= 50_000_000)
        throw new Error('Responsive images exceed the 50 MB delivery budget')
      const referenced = new Set(files.map(({ path }) => path))
      const stale = Object.keys(manifest).filter((path) => !referenced.has(path))
      const unexpected = readdirSync('public/media').filter(
        (name) => !outputs.has('/media/' + name)
      )
      if (stale.length || unexpected.length) {
        throw new Error(
          'Review unreferenced manifest entries or delivery files:\n' +
            [...stale, ...unexpected].join('\n')
        )
      }
    }
  }
} else {
  throw new Error('Expected --check, --sync, --pull or --build')
}
