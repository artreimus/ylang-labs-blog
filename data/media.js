// Server only. Client components receive just the candidates for their own images.
const { existsSync, readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
/** @typedef {{sha256: string, size: number, width: number, height: number}} Variant */
/** @type {Record<string, {sha256: string, size: number, width?: number, height?: number, variants?: Variant[], social?: Variant}>} */
const manifest = require('./media-manifest.json')
const basePath = process.env.BASE_PATH || ''
const allowed =
  /^\/static\/images\/(blogs|projects)\/[\w-]+\/(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|avif|mp4|webm)$/i

function managed(path) {
  return allowed.test(path) && !/^(?:source-|postImage\.)|no-watermark/i.test(path.split('/').pop())
}

const video = (path) => /\.(mp4|webm)$/i.test(path)
function deliveryPath(path, file, social = false) {
  if (!/^[a-f0-9]{64}$/.test(file.sha256)) throw new Error('Invalid media digest for ' + path)
  const extension = video(path)
    ? path.slice(path.lastIndexOf('.')).toLowerCase()
    : social
      ? '.jpg'
      : '.webp'
  return '/media/' + file.sha256 + extension
}

// Keep old image embeds usable, including the retired GIFs and the renamed Gemma diagram.
const aliases = Object.create(null)
for (const [slug, poster] of Object.entries({
  'auto-diagram': 'homescreen.png',
  'davincis-notebook': 'iphone.png',
  'deep-agent-studio': 'main-interface.png',
  'langgraph-react-agent-studio': 'app-1.png',
  'open-deep-research-ui': 'main-interface.png',
  textura: 'app-1.png',
})) {
  const base = '/static/images/projects/' + slug
  aliases[base + '/demo.gif'] = base + '/' + poster
}
const gemma = '/static/images/blogs/gemma-4-open-models-edge-agent-workflows'
aliases[gemma + '/source-artwork.png'] = gemma + '/gemma-4-deployment-ladder.png'

// Inspect author overrides only at dev-server startup. A restored, unchanged backup
// must still exercise the exact same WebPs and MP4s as production.
const overrides = new Set()
if (process.env.NODE_ENV === 'development' && process.env.VERCEL !== '1') {
  for (const [path, entry] of Object.entries(manifest)) {
    if (!managed(path) || !existsSync('public' + path)) continue
    const hash = createHash('sha256')
      .update(readFileSync('public' + path))
      .digest('hex')
    if (hash !== entry.sha256) overrides.add(path)
  }
}

/** @param {string | undefined} src */
function assetUrl(src, width = Infinity) {
  if (!src) return src
  const path = aliases[src] || src
  const entry = manifest[path]
  if (!entry || overrides.has(path)) return path
  if (video(path)) return deliveryPath(path, entry)
  const variants = entry.variants
  if (!variants?.length) return path
  return deliveryPath(path, variants.find((v) => v.width >= width) || variants.at(-1))
}

/** Use a JPEG for crawlers that cannot decode WebP. */
function socialUrl(src) {
  const preview = manifest[src]?.social
  return preview ? basePath + deliveryPath(src, preview, true) : assetUrl(src)
}

/** @param {string} src */
function imageSource(src) {
  const path = aliases[src] || src
  const entry = manifest[path]
  if (!entry?.variants?.length || !entry.width || !entry.height || overrides.has(path)) return path
  return {
    src: basePath + assetUrl(path),
    width: entry.width,
    height: entry.height,
    srcSet: entry.variants
      .map((v) => basePath + deliveryPath(path, v) + ' ' + v.width + 'w')
      .join(', '),
  }
}

function mediaRedirects() {
  const paths = [...Object.keys(manifest), ...Object.keys(aliases)]
  return paths.flatMap((source) => {
    const destination = assetUrl(source)
    return destination === source ? [] : [{ source, destination, permanent: false }]
  })
}

module.exports = {
  assetUrl,
  socialUrl,
  imageSource,
  deliveryPath,
  mediaRedirects,
  managed,
  video,
  manifest,
}
