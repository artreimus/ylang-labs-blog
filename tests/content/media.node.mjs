import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
  existsSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import storage from '../../data/media.js'
import { encode } from '../../scripts/encode-media.mjs'
import { inventory, pull, references, validateDelivery } from '../../scripts/media.mjs'

test('only public delivery media is eligible, including nested covers and inline figures', () => {
  const folder = '/static/images/blogs/example'
  const mdx = `---
draft: false
images: ['${folder}/art/header.png']
---
<Image src="${folder}/figure.png" />
![sample](${folder}/plot.webp)
`
  assert.deepEqual(references(mdx), [
    folder + '/art/header.png',
    folder + '/figure.png',
    folder + '/plot.webp',
  ])
  assert.deepEqual(references(mdx.replace('false', 'true')), [])
})

test('published references to ignored working files fail before encoding or deployment', () => {
  const folder = '/static/images/blogs/example'
  for (const filename of ['source-artwork.png', 'header-no-watermark.png', '../private.png']) {
    const mdx = `<Image src="${folder}/${filename}" />`
    assert.throws(() => references(mdx), /Unsupported delivery path/)
    assert.deepEqual(references(`---\ndraft: true\n---\n${mdx}`), [])
  }
})

test('a sync scoped to one slug cannot include a different post', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ylang-scope-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const path = '/static/images/projects/demo'
  mkdirSync(join(root, 'public' + path), { recursive: true })
  mkdirSync(join(root, 'data/projects'), { recursive: true })
  mkdirSync(join(root, 'data/blogs'), { recursive: true })
  writeFileSync(join(root, 'public' + path, 'demo.mp4'), 'demo')
  writeFileSync(
    join(root, 'data/projects/demo.mdx'),
    `---
video: '${path}/demo.mp4'
---
<Image src="/static/images/blogs/other/private.png" />
`
  )
  writeFileSync(
    join(root, 'data/blogs/other.mdx'),
    '![unpublished](/static/images/blogs/other/private.png)'
  )
  const files = inventory(root, {}, 'demo')
  assert.deepEqual(
    files.map((file) => file.path),
    [path + '/demo.mp4']
  )
  assert.throws(() => inventory(root, {}, 'other-slug'), /No non-draft/)
})

test('inventory reads rendered static MDX references and ignores comments and examples', () => {
  const folder = '/static/images/blogs/example'
  const source = [
    '{/* <Image src="' + folder + '/private.png" /> */}',
    '`<Image src="' + folder + '/inline.png" />`',
    '~~~mdx\n<Image src="' + folder + '/code.png" />\n~~~',
    '<Image src = "' + folder + '/poster.png" />',
    'Inline <Image src={"' + folder + '/inline-real.png"} />',
    '<video poster="' + folder + '/still.png" />',
    '[Download](' + folder + '/demo.mp4)',
    '![Figure][plot]',
    '[plot]: ' + folder + '/plot.png',
    '[unused]: ' + folder + '/private.png',
  ].join('\n\n')
  assert.deepEqual(references(source), [
    folder + '/poster.png',
    folder + '/inline-real.png',
    folder + '/still.png',
    folder + '/demo.mp4',
    folder + '/plot.png',
  ])
})

test('a clean checkout resolves real image candidates, posters and unchanged videos locally', () => {
  const base = '/static/images/projects/textura'
  const path = base + '/app-1.png'
  const original = storage.manifest[path]
  const image = storage.imageSource(path)
  assert.equal(image.width, original.width)
  assert.equal(image.height, original.height)
  assert.equal(image.src, storage.assetUrl(path))
  assert.equal(
    image.srcSet,
    original.variants.map((v) => '/media/' + v.sha256 + '.webp ' + v.width + 'w').join(', ')
  )
  assert.equal(
    storage.assetUrl(path, 1080),
    '/media/' + original.variants.find((v) => v.width === 1080).sha256 + '.webp'
  )
  assert(!image.src.includes(original.sha256))
  assert.equal(storage.socialUrl(path), '/media/' + original.social.sha256 + '.jpg')
  const video = base + '/demo.mp4'
  assert.equal(storage.assetUrl(video), '/media/' + storage.manifest[video].sha256 + '.mp4')
  for (const other of ['/static/icons/logo.svg', 'https://example.com/p.png', undefined]) {
    assert.equal(storage.assetUrl(other), other)
  }
})

test('published URLs, legacy GIF posters and the old Gemma diagram redirect in one hop', () => {
  const routes = storage.mediaRedirects()
  const redirects = new Map(
    routes.map(({ source, destination, permanent }) => {
      assert.equal(permanent, false)
      assert.match(destination, /^\/media\/[a-f0-9]{64}\.(webp|mp4|webm)$/)
      assert(existsSync('public' + destination))
      return [source, destination]
    })
  )
  assert.equal(redirects.size, routes.length)
  for (const path of Object.keys(storage.manifest)) {
    assert.equal(redirects.get(path), storage.assetUrl(path))
  }
  const posters = {
    'auto-diagram': 'homescreen.png',
    'davincis-notebook': 'iphone.png',
    'deep-agent-studio': 'main-interface.png',
    'langgraph-react-agent-studio': 'app-1.png',
    'open-deep-research-ui': 'main-interface.png',
    textura: 'app-1.png',
  }
  for (const [slug, name] of Object.entries(posters)) {
    const base = '/static/images/projects/' + slug
    assert.equal(redirects.get(base + '/demo.gif'), redirects.get(base + '/' + name))
  }
  const gemma = '/static/images/blogs/gemma-4-open-models-edge-agent-workflows/'
  assert.equal(
    redirects.get(gemma + 'source-artwork.png'),
    redirects.get(gemma + 'gemma-4-deployment-ladder.png')
  )
})

test('generating a version is idempotent, detects corruption and refuses changed inputs', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ylang-encode-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const path = '/static/images/projects/demo/screen.png'
  for (const dir of ['data/blogs', 'data/projects', 'public/static/images/projects/demo']) {
    mkdirSync(join(root, dir), { recursive: true })
  }
  writeFileSync(join(root, 'data/projects/demo.mdx'), '---\nimage: ' + path + '\n---')
  const file = join(root, 'public', path)
  assert.throws(() => inventory(root), /Missing local file/)
  const png = readFileSync('public/static/favicons/web-app-manifest-512x512.png')
  writeFileSync(file, png)
  const [item] = inventory(root)
  const encoded = await encode(root, item)
  assert.deepEqual(await encode(root, item), encoded)
  assert.notEqual(encoded.sha256, encoded.variants[0].sha256)
  assert(encoded.social && encoded.social.sha256 !== encoded.variants[0].sha256)
  writeFileSync(file, Buffer.concat([png, Buffer.from('edit')]))
  await assert.rejects(encode(root, item), /mismatch/)
  rmSync(file)
  const restored = inventory(root, { [path]: encoded })
  assert.equal(restored[0].changed, false)
  const outputs = validateDelivery(root, restored)
  const target = join(root, 'public', outputs.keys().next().value)
  const bytes = readFileSync(target)
  bytes[0] ^= 1
  writeFileSync(target, bytes)
  assert.throws(() => validateDelivery(root, restored), /mismatch/)
  rmSync(target)
  assert.throws(() => validateDelivery(root, restored), /ENOENT/)
})

test('offline recovery rejects invalid bytes and symlinks, and preserves local edits', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ylang-pull-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const path = '/static/images/projects/textura/demo.mp4'
  const entry = storage.manifest[path]
  const manifest = { [path]: entry }
  const backup = join(root, 'backup')
  const file = join(root, 'public', path)
  mkdirSync(join(backup, 'static/images/projects/textura'), { recursive: true })
  writeFileSync(join(backup, path), 'corrupt')
  assert.throws(() => pull(root, manifest, 'textura'), /offline backup/)
  assert.throws(() => pull(root, manifest, 'textura', backup), /mismatch/)
  assert.equal(existsSync(file), false)
  writeFileSync(join(backup, path), readFileSync('public' + storage.assetUrl(path)))
  assert.equal(pull(root, manifest, 'textura', backup), 1)
  writeFileSync(file, 'local edit')
  assert.equal(pull(root, manifest, 'textura', backup), 0)
  assert.equal(readFileSync(file, 'utf8'), 'local edit')
  rmSync(file)
  symlinkSync(join(backup, path), file)
  assert.throws(() => pull(root, manifest, 'textura', backup), /symlink/)
})
