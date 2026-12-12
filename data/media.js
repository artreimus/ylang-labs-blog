// Server only. Cloud reads are public. Local overrides are detected on startup.
const { existsSync } = require('node:fs')
/** @type {Record<string, {sha256: string, size: number, width?: number, height?: number}>} */
const manifest = require('./media-manifest.json')
const origin = 'https://ssq8y7rnqrxssjjk.public.blob.vercel-storage.com'
const allowed =
  /^\/static\/images\/(blogs|projects)\/[\w-]+\/(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|avif|mp4|webm)$/i

function managed(path) {
  return allowed.test(path) && !/^(?:source-|postImage\.)|no-watermark/i.test(path.split('/').pop())
}

function blobKey(path, entry) {
  const positive = (n) => Number.isSafeInteger(n) && n > 0
  if (
    !managed(path) ||
    !/^[a-f0-9]{64}$/.test(entry.sha256) ||
    !positive(entry.size) ||
    (!/\.(mp4|webm)$/i.test(path) && !(positive(entry.width) && positive(entry.height)))
  ) {
    throw new Error('Invalid media manifest entry for ' + path)
  }
  return 'ylang/' + entry.sha256 + '/' + path.split('/').pop()
}

const media = {}
for (const [path, entry] of Object.entries(manifest)) {
  const key = blobKey(path, entry)
  if (process.env.VERCEL !== '1' && existsSync('public' + path)) continue
  media[path] = origin + '/' + key
}

/** @param {string | undefined} src */
function assetUrl(src) {
  return (src && media[src]) || src
}

module.exports = { assetUrl, blobKey, managed, manifest, media, origin }
