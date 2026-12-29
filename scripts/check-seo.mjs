// Check the actual static HTML emitted by pnpm build, without starting another server in CI.
import { readFileSync } from 'node:fs'
import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic'
import { visit } from 'unist-util-visit'
import { allBlogs, allProjects } from '../.contentlayer/generated/index.mjs'
import site from '../data/siteMetadata.js'
import media from '../data/media.js'

const root = '.next/server/app'
// A local server may cache 404 HTML. Only accept paths emitted by the build.
const { routes: prerendered } = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'))
const xml = readFileSync(`${root}/sitemap.xml.body`, 'utf8')
const routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname)
const pages = new Set(routes)
const titles = new Map()
const descriptions = new Map()
const errors = []
if (!pages.has('/') || routes.length !== pages.size) throw new Error('Invalid sitemap')

const documents = new Map([...allBlogs, ...allProjects].map((doc) => [`/${doc.path}`, doc]))
for (const [path, doc] of documents) {
  if (pages.has(path) === Boolean(doc.draft)) errors.push(`${path} wrong sitemap visibility`)
}

function unique(index, field, value, path) {
  if (!value?.trim()) errors.push(`${path} missing ${field}`)
  else if (index.has(value)) errors.push(`${path} duplicates ${field} of ${index.get(value)}`)
  else index.set(value, path)
}

// Walk from home to catch orphan pages and links that resolve relative to an article.
const linked = new Set(['/'])
for (const path of linked) {
  const url = new URL(path, site.siteUrl)
  const html = readFileSync(`${root}${path === '/' ? '/index' : path}.html`, 'utf8')
  const tree = fromHtmlIsomorphic(html)
  const tags = []
  visit(tree, 'element', (node) => {
    tags.push(node)
    const { src, srcSet, poster, imageSrcSet, sizes } = node.properties
    for (const source of [src, srcSet, poster, imageSrcSet]) {
      if (source && /\/_next\/image\?|\.blob\.vercel-storage\.com\//i.test(source)) {
        errors.push(`${path} requests metered media: ${source}`)
      }
    }
    if (node.tagName === 'img' && src?.startsWith('/media/') && (!srcSet || !sizes)) {
      errors.push(`${path} missing responsive attributes on ${src}`)
    }
    if (node.tagName !== 'a' || !node.properties.href) return
    const target = new URL(node.properties.href, url)
    if (target.origin !== url.origin) return
    const dest = target.pathname.replace(/\/$/, '') || '/'
    if (dest.startsWith('/static/') || dest.endsWith('/feed.xml')) return
    if (!Object.hasOwn(prerendered, dest)) {
      errors.push(`${path} links to missing page ${dest}`)
    } else linked.add(dest)
  })
  const head = tags.find((node) => node.tagName === 'head').children
  const meta = (name) => head.find((node) => node.properties?.name === name)?.properties.content
  const canonical = head.find((node) => node.properties?.rel?.includes('canonical'))?.properties
    .href
  const title = head.find((node) => node.tagName === 'title')?.children[0]?.value
  unique(titles, 'title', title, path)
  unique(descriptions, 'description', meta('description'), path)
  const document = documents.get(path)
  const expected = new URL(document?.canonicalUrl || path, site.siteUrl)
  if (!canonical || new URL(canonical).href !== expected.href)
    errors.push(`${path} incorrect canonical`)
  if (meta('robots')?.includes('noindex')) errors.push(`${path} is noindex`)
  if (tags.filter((node) => node.tagName === 'h1').length !== 1) errors.push(`${path} needs one H1`)
  if (document?.draft) errors.push(`${path} links to a draft`)
  if (document) {
    const hero =
      document.image ?? (Array.isArray(document.images) ? document.images[0] : document.images)
    if (hero && media.managed(hero)) {
      const expectedImage = new URL(media.socialUrl(hero), site.siteUrl).href
      const og = head.find((node) => node.properties?.property === 'og:image')
      if (og?.properties.content !== expectedImage || meta('twitter:image') !== expectedImage) {
        errors.push(`${path} incorrect social preview`)
      }
    }
    const schema = tags.find((node) => node.properties.type === 'application/ld+json')
    const article = schema && JSON.parse(schema.children[0].value)
    if (
      article?.['@type'] !== (document.type === 'Blog' ? 'BlogPosting' : 'WebPage') ||
      article.url !== url.href ||
      !article.author?.length ||
      article.author.some((person) => !person.url || !pages.has(new URL(person.url).pathname))
    ) {
      errors.push(`${path} invalid page or author structured data`)
    }
  }
}
for (const path of pages) {
  if (!linked.has(path)) errors.push(`${path} unreachable from home`)
}
if (errors.length) throw new Error(errors.join('\n'))
console.log(`SEO checks passed for ${linked.size} pages including ${pages.size} sitemap URLs.`)
