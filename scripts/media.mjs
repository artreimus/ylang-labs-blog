import { createHash } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import matter from 'gray-matter'
import imageSize from 'image-size'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkMdx from 'remark-mdx'
import { visit } from 'unist-util-visit'
import storage from '../data/media.js'

const { deliveryPath, managed, video } = storage
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

const parser = remark().use(remarkMdx).use(remarkGfm).use(remarkMath)

export function references(source) {
  const { data, content } = matter(source)
  if (data.draft === true) return []
  const paths = [data.cardImage, data.image, data.video, data.images].flat()
  const tree = parser.parse(content)
  const definitions = new Map()
  visit(tree, 'definition', ({ identifier, url }) => {
    if (!definitions.has(identifier)) definitions.set(identifier, url)
  })
  visit(tree, (node) => {
    if (node.type === 'image' || node.type === 'link') paths.push(node.url)
    if (node.type === 'imageReference' || node.type === 'linkReference') {
      paths.push(definitions.get(node.identifier))
    }
    if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') return
    for (const { name, value } of node.attributes) {
      if (name !== 'src' && name !== 'href' && name !== 'poster') continue
      if (typeof value === 'string') paths.push(value)
      // Inspect static strings only. Never evaluate author expressions when preparing files.
      const expression = value?.data?.estree?.body[0]?.expression
      if (expression?.type === 'Literal') paths.push(expression.value)
    }
  })
  return paths.filter((path) => {
    if (typeof path !== 'string') return false
    if (managed(path)) return true
    // An ignored working image in published MDX would disappear on a clean deployment.
    if (
      /^\/static\/images\/(blogs|projects)\/.*\.(png|jpe?g|webp|avif|gif|mp4|webm)([?#].*)?$/i.test(
        path
      )
    ) {
      throw new Error('Unsupported delivery path: ' + path)
    }
    return false
  })
}

export function localFile(root, path, directory = 'public') {
  const dir = realpathSync(root)
  const file = resolve(dir, directory + path)
  if (!file.startsWith(resolve(dir, directory) + sep))
    throw new Error('Invalid media path: ' + path)
  for (let part = file; part !== dir; part = dirname(part)) {
    if (lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error('Refusing media symlink: ' + path)
    }
  }
  return file
}

// Site portraits and the About logo are tracked sources. Do not include them in a post sync.
function siteImages(root) {
  const paths = new Set()
  for (const kind of ['authors', 'company']) {
    const folder = resolve(root, 'data', kind)
    if (!existsSync(folder)) continue
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.mdx'))) {
      const { data } = matter.read(resolve(folder, file))
      const path = kind === 'authors' ? data.avatar : data.logo
      if (/^\/static\/images\/(?:avatars\/)?[\w-]+\.(png|jpe?g|webp|avif)$/i.test(path))
        paths.add(path)
    }
  }
  return paths
}

export function inventory(root = process.cwd(), manifest = {}, slug, siteOnly = false) {
  const paths = slug ? new Set() : siteImages(root)
  const previews = new Set()
  if (!siteOnly) {
    for (const kind of ['blogs', 'projects']) {
      const folder = resolve(root, 'data', kind)
      for (const file of readdirSync(folder, { recursive: true })) {
        if (!file.endsWith('.mdx') || (slug && file !== slug + '.mdx')) continue
        const source = readFileSync(resolve(folder, file), 'utf8')
        const { data } = matter(source)
        if (data.draft === true) continue
        for (const path of [data.image, data.images].flat()) {
          if (typeof path === 'string' && managed(path)) {
            if (video(path)) throw new Error('Use a still image for social previews: ' + path)
            previews.add(path)
          }
        }
        for (const path of references(source)) {
          if (!slug || path.startsWith('/static/images/' + kind + '/' + slug + '/')) paths.add(path)
        }
      }
    }
  }
  if (slug && !paths.size) throw new Error('No non-draft delivery media for ' + slug)
  return [...paths].sort().map((path) => {
    const file = localFile(root, path, managed(path) ? 'public' : 'assets')
    const social = previews.has(path)
    const previous = manifest[path]
    if (!managed(path) && !existsSync(file)) throw new Error('Missing site image source: ' + file)
    let entry = previous
    if (existsSync(file)) {
      const bytes = readFileSync(file)
      const sha256 = digest(bytes)
      const image = !video(path) && imageSize(bytes)
      if (
        sha256 !== previous?.sha256 ||
        (social && !previous.social) ||
        (image && !previous.variants?.length)
      ) {
        entry = { sha256, size: bytes.length }
        if (image) Object.assign(entry, { width: image.width, height: image.height })
      } else if (
        bytes.length !== previous.size ||
        (image && (image.width !== previous.width || image.height !== previous.height))
      ) {
        throw new Error('Source metadata mismatch: ' + path)
      }
    }
    if (!entry) throw new Error('Missing local file and manifest entry: ' + path)
    if (social && entry === previous && !entry.social) {
      throw new Error('Restore the original before generating a social preview: ' + path)
    }
    return { path, file, entry, social, changed: entry !== previous }
  })
}

export function verifyBytes(bytes, entry, path) {
  if (bytes.length !== entry.size || digest(bytes) !== entry.sha256) {
    throw new Error('Size or SHA-256 mismatch: ' + path)
  }
}

// Restore verified originals from an offline backup. Never overwrite a local edit.
export function pull(root, manifest, slug, from) {
  if (!from) throw new Error('Provide an offline backup with --from <directory>')
  const paths = Object.keys(manifest).filter(
    (path) => managed(path) && (!slug || path.split('/')[4] === slug)
  )
  if (!paths.length) throw new Error('No matching manifest entries')
  let count = 0
  for (const path of paths) {
    const file = localFile(root, path)
    if (existsSync(file)) continue
    const bytes = readFileSync(resolve(from, '.' + path))
    verifyBytes(bytes, manifest[path], path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes, { flag: 'wx' })
    count++
  }
  return count
}

function positive(n) {
  return Number.isSafeInteger(n) && n > 0
}

export function validateDelivery(root, files) {
  const outputs = new Map()
  for (const { path, entry } of files) {
    const isVideo = video(path)
    if (!/^[a-f0-9]{64}$/.test(entry.sha256) || !positive(entry.size)) {
      throw new Error('Invalid source metadata: ' + path)
    }
    if (
      !isVideo &&
      (!positive(entry.width) || !positive(entry.height) || !entry.variants?.length)
    ) {
      throw new Error('Missing dimensions or WebP variants: ' + path)
    }
    if (entry.social) {
      const url = deliveryPath(path, entry.social, true)
      const bytes = readFileSync(localFile(root, url))
      verifyBytes(bytes, entry.social, url)
      const { type, width, height } = imageSize(bytes)
      if (type !== 'jpg' || width !== entry.social.width || height !== entry.social.height) {
        throw new Error('Invalid social preview: ' + url)
      }
      outputs.set(url, bytes.length)
    }
    let lastWidth = 0
    for (const variant of isVideo ? [entry] : entry.variants) {
      const url = deliveryPath(path, variant)
      const bytes = readFileSync(localFile(root, url))
      verifyBytes(bytes, variant, url)
      if (isVideo) {
        const magic = path.toLowerCase().endsWith('.mp4')
          ? bytes.toString('ascii', 4, 8) === 'ftyp'
          : bytes.subarray(0, 4).toString('hex') === '1a45dfa3'
        if (!magic) throw new Error('Invalid video container: ' + path)
      } else {
        const { type, width, height } = imageSize(bytes)
        if (
          type !== 'webp' ||
          width !== variant.width ||
          height !== variant.height ||
          width <= lastWidth ||
          width > entry.width ||
          Math.abs(height - (width * entry.height) / entry.width) > 1
        ) {
          throw new Error('Invalid responsive image dimensions: ' + url)
        }
        lastWidth = width
      }
      outputs.set(url, bytes.length)
    }
  }
  return outputs
}
