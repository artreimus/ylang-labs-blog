import { digest, localFile, verifyBytes } from './media.mjs'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'
import storage from '../data/media.js'

const { deliveryPath, video } = storage

function profile(path, width) {
  if (path.includes('/avatars/')) return { widths: [96, 256, 1024], quality: 85 }
  if (path.endsWith('/logo-yellow-bg.jpeg')) return { widths: [320, 800, 1600], quality: 90 }
  if (path.endsWith('/cardImage.png')) return { widths: [240, 600], quality: 80 }
  if (path.endsWith('/blogHeader.png')) return { widths: [640, width], quality: 82 }
  // Keep a native-resolution candidate for fine print in figures and screenshots.
  const widths = path.includes('/projects/') ? [480, 1080] : [720]
  return { widths: [...widths.filter((w) => w * 1.25 < width), width], quality: 86 }
}

export async function encode(root, { path, file, entry, social }) {
  const input = readFileSync(file)
  verifyBytes(input, entry, path)
  function save(bytes, info, preview = false) {
    const target = localFile(root, deliveryPath(path, info, preview))
    mkdirSync(dirname(target), { recursive: true })
    if (!existsSync(target)) writeFileSync(target, bytes, { flag: 'wx' })
    else if (digest(readFileSync(target)) !== info.sha256)
      throw new Error('Corrupt file: ' + target)
  }
  if (video(path)) {
    save(input, entry)
    return entry
  }
  const { widths, quality } = profile(path, entry.width)
  const variants = []
  for (const width of new Set(widths.map((w) => Math.min(w, entry.width)))) {
    const { data: lossy, info } = await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, smartSubsample: true, effort: 6 })
      .toBuffer({ resolveWithObject: true })
    let data = lossy
    // Line art and UI captures can be smaller *and* pixel-exact in lossless mode.
    if (width === entry.width && !path.endsWith('/blogHeader.png')) {
      const lossless = await sharp(input).webp({ lossless: true }).toBuffer()
      if (lossless.length < data.length) data = lossless
    }
    const variant = {
      sha256: digest(data),
      size: data.length,
      width: info.width,
      height: info.height,
    }
    save(data, variant)
    variants.push(variant)
  }
  if (!social) return { ...entry, variants }
  const { data, info } = await sharp(input)
    .resize({ width: 1200, withoutEnlargement: true })
    .flatten({ background: 'white' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true })
  const preview = {
    sha256: digest(data),
    size: data.length,
    width: info.width,
    height: info.height,
  }
  save(data, preview, true)
  return { ...entry, variants, social: preview }
}
