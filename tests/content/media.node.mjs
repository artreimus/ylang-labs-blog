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
import { inventory, publish, pull, references } from '../../scripts/media.mjs'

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

test('published references to ignored working files fail before upload or deployment', () => {
  const folder = '/static/images/blogs/example'
  for (const filename of ['source-artwork.png', 'header-no-watermark.png', '../private.png']) {
    const mdx = `<Image src="${folder}/${filename}" />`
    assert.throws(() => references(mdx), /Unsupported delivery path/)
    assert.deepEqual(references(`---\ndraft: true\n---\n${mdx}`), [])
  }
})

test('retries reuse earlier uploads and a changed file gets a new immutable URL', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ylang-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const path = '/static/images/projects/demo'
  for (const dir of ['data/blogs', 'data/projects', 'public' + path]) {
    mkdirSync(join(root, dir), { recursive: true })
  }
  writeFileSync(
    join(root, 'data/projects/demo.mdx'),
    `---
image: '${path}/cover.png'
video: '${path}/demo.mp4'
---`
  )
  const cover = join(root, 'public' + path, 'cover.png')
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
    'base64'
  )
  writeFileSync(cover, png)
  assert.throws(() => inventory(root), /Missing local file/)
  writeFileSync(join(root, 'public' + path, 'demo.mp4'), 'video')
  const saved = new Map([
    ['ylang/seed', { pathname: 'ylang/seed', url: storage.origin + '/ylang/seed' }],
  ])
  let fail = true
  const store = {
    list: async ({ cursor }) =>
      cursor ? { blobs: [...saved.values()] } : { blobs: [], cursor: 'next' },
    put: async (key, bytes, options) => {
      assert.equal(options.allowOverwrite, false)
      assert.equal(saved.has(key), false)
      if (fail && key.endsWith('.mp4')) throw new Error('offline')
      const blob = {
        pathname: key,
        size: bytes.length,
        url: storage.origin + '/' + key,
      }
      saved.set(key, blob)
      return blob
    },
  }
  await assert.rejects(publish(inventory(root), store), /offline/)
  fail = false
  const retry = await publish(inventory(root), store)
  assert.equal(retry.uploaded, 1)
  assert.equal((await publish(inventory(root), store)).uploaded, 0)
  writeFileSync(cover, Buffer.concat([png, Buffer.from('second')]))
  const updated = await publish(inventory(root), store)
  assert.equal(updated.uploaded, 1)
  assert.notDeepEqual(updated.manifest[path + '/cover.png'], retry.manifest[path + '/cover.png'])

  rmSync(cover)
  const cloud = inventory(root, updated.manifest, 'demo')
  assert.equal(
    cloud.some((file) => file.changed),
    false
  )
  assert.equal(cloud[0].entry.width, 1)
  assert.throws(() => inventory(root, updated.manifest, 'other'), /No non-draft/)
  await assert.rejects(
    pull(root, updated.manifest, 'demo', async () => new Response('corrupt')),
    /Invalid download/
  )
  assert.equal(existsSync(cover), false)
  const video = join(root, 'public' + path, 'demo.mp4')
  writeFileSync(video, 'local edit')
  const count = await pull(root, retry.manifest, 'demo', async () => new Response(png))
  assert.equal(count, 1)
  assert.deepEqual(readFileSync(cover), png)
  assert.equal(readFileSync(video, 'utf8'), 'local edit')
  rmSync(cover)
  symlinkSync(video, cover)
  await assert.rejects(pull(root, retry.manifest, 'demo'), /symlink/)
  assert.throws(() => inventory(root, retry.manifest), /symlink/)
})

test('a sync scoped to one slug cannot include a different post or a foreign store', async (t) => {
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
  let writes = 0
  for (const blobs of [[], [{ url: 'https://example.com/unrelated' }]]) {
    await assert.rejects(
      publish(files, {
        list: async () => ({ blobs }),
        put: async () => {
          writes++
        },
      }),
      /Unexpected Blob store/
    )
  }
  assert.equal(writes, 0)
})

test('inventory reads rendered static MDX references and ignores comments and examples', () => {
  const folder = '/static/images/blogs/example'
  const source = [
    '{/* <Image src="' + folder + '/private.png" /> */}',
    '`<Image src="' + folder + '/inline.png" />`',
    '~~~mdx\n<Image src="' + folder + '/code.png" />\n~~~',
    '<Image src = "' + folder + '/poster.png" />',
    'Inline <Image src={"' + folder + '/inline-real.png"} />',
    '[Download](' + folder + '/demo.mp4)',
    '![Figure][plot]',
    '[plot]: ' + folder + '/plot.png',
    '[unused]: ' + folder + '/private.png',
  ].join('\n\n')
  assert.deepEqual(references(source), [
    folder + '/poster.png',
    folder + '/inline-real.png',
    folder + '/demo.mp4',
    folder + '/plot.png',
  ])
})
