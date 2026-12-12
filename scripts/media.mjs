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
import { dirname, resolve } from 'node:path'
import matter from 'gray-matter'
import imageSize from 'image-size'
import storage from '../data/media.js'

const { blobKey, managed, origin } = storage
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

export function references(source) {
  const { data, content } = matter(source)
  if (data.draft === true) return []
  const paths = [data.cardImage, data.image, data.video, data.images].flat()
  const body = content.replace(/^```[^]*?^```/gm, '')
  for (const match of body.matchAll(/(?:\b(?:src|href)=["']|!\[[^\]]*\]\()([^"')\s]+)/g)) {
    paths.push(match[1])
  }
  return paths.filter((path) => typeof path === 'string' && managed(path))
}

function localFile(root, path) {
  const dir = realpathSync(root)
  const file = resolve(dir, 'public' + path)
  for (let part = file; part !== dir; part = dirname(part)) {
    if (lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error('Refusing media symlink: ' + path)
    }
  }
  return file
}

export function inventory(root = process.cwd(), manifest = {}, slug) {
  const paths = new Set()
  for (const kind of ['blogs', 'projects']) {
    const folder = resolve(root, 'data', kind)
    for (const file of readdirSync(folder, { recursive: true })) {
      if (!file.endsWith('.mdx') || (slug && file !== slug + '.mdx')) continue
      for (const path of references(readFileSync(resolve(folder, file), 'utf8'))) {
        if (!slug || path.startsWith('/static/images/' + kind + '/' + slug + '/')) paths.add(path)
      }
    }
  }
  if (slug && !paths.size) throw new Error('No non-draft delivery media for ' + slug)
  return [...paths].sort().map((path) => {
    const file = localFile(root, path)
    const previous = manifest[path]
    let entry = previous
    if (existsSync(file)) {
      const bytes = readFileSync(file)
      entry = { sha256: digest(bytes), size: bytes.length }
      if (!/\.(mp4|webm)$/i.test(path)) {
        const { width, height } = imageSize(bytes)
        Object.assign(entry, { width, height })
      }
    }
    if (!entry) throw new Error('Missing local file and manifest entry: ' + path)
    return {
      path,
      file,
      entry,
      size: entry.size,
      key: blobKey(path, entry),
      changed: entry.sha256 !== previous?.sha256,
    }
  })
}

async function batches(items, operation) {
  for (let i = 0; i < items.length; i += 4) {
    await Promise.all(items.slice(i, i + 4).map(operation))
  }
}

export async function pull(root, manifest, slug, request = fetch) {
  const entries = Object.entries(manifest).filter(([path]) => !slug || path.split('/')[4] === slug)
  if (!entries.length) throw new Error('No matching manifest entries')
  let downloaded = 0
  await batches(entries, async ([path, entry]) => {
    const key = blobKey(path, entry)
    const file = localFile(root, path)
    if (existsSync(file)) return
    const response = await request(origin + '/' + key, {
      redirect: 'error',
      signal: AbortSignal.timeout(60000),
    })
    if (!response.ok) throw new Error('Download failed: ' + response.status + ' ' + path)
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length !== entry.size || digest(bytes) !== entry.sha256)
      throw new Error('Invalid download: ' + path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes, { flag: 'wx' })
    downloaded++
  })
  return downloaded
}

export async function publish(files, { list, put }) {
  const known = new Map()
  let cursor
  do {
    const page = await list({ prefix: 'ylang/', cursor })
    for (const blob of page.blobs) {
      if (new URL(blob.url).origin !== origin) throw new Error('Unexpected Blob store')
      known.set(blob.pathname, blob)
    }
    cursor = page.cursor
  } while (cursor)
  const manifest = {}
  let uploaded = 0
  async function upload({ path, file, size, key }) {
    let blob = known.get(key)
    if (!blob) {
      const bytes = readFileSync(file)
      if (!key.startsWith('ylang/' + digest(bytes) + '/')) {
        throw new Error('Media changed during upload: ' + path)
      }
      blob = await put(key, bytes, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: false,
        cacheControlMaxAge: 31536000,
      })
      known.set(key, blob)
      uploaded++
    }
    if (blob.url !== origin + '/' + key || (blob.size != null && blob.size !== size)) {
      throw new Error('Unexpected Blob result for ' + path)
    }
  }
  await batches([...new Map(files.map((item) => [item.key, item])).values()], upload)
  for (const { path, entry } of files) manifest[path] = entry
  return { manifest, uploaded }
}
