import { writeFileSync, mkdirSync, readFileSync } from 'fs'
import path from 'path'
import { slug } from 'github-slugger'
import { escape } from 'pliny/utils/htmlEscaper.js'
import buildFlags from '../data/build-flags.js'
import siteMetadata from '../data/siteMetadata.js'
import { sortPosts } from 'pliny/utils/contentlayer.js'
import { allBlogs } from '../.contentlayer/generated/index.mjs'

// Read tag data file directly since we can't use assert syntax
const tagData = JSON.parse(
  readFileSync(new URL('../app/blog-tag-data.json', import.meta.url), 'utf-8')
)

const outputFolder = buildFlags.staticExport ? 'out' : 'public'

const getPostUrl = (config, post) => `${config.siteUrl}/${post.path || `blogs/${post.slug}`}`

const generateRssItem = (config, post) => {
  const postUrl = getPostUrl(config, post)
  return `
  <item>
    <guid>${postUrl}</guid>
    <title>${escape(post.title)}</title>
    <link>${postUrl}</link>
    ${post.summary ? `<description>${escape(post.summary)}</description>` : ''}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${config.email} (${config.author})</author>
    ${post.tags && post.tags.map((t) => `<category>${escape(t)}</category>`).join('')}
  </item>
`
}

const generateRss = (config, posts, page = 'feed.xml') => `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(config.title)}</title>
      <link>${config.siteUrl}/blogs</link>
      <description>${escape(config.description)}</description>
      <language>${config.language}</language>
      <managingEditor>${config.email} (${config.author})</managingEditor>
      <webMaster>${config.email} (${config.author})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      <atom:link href="${config.siteUrl}/${page}" rel="self" type="application/rss+xml"/>
      ${posts.map((post) => generateRssItem(config, post)).join('')}
    </channel>
  </rss>
`

function generateRSS(config, allBlogs, page = 'feed.xml') {
  const publishPosts = sortPosts(allBlogs.filter((post) => post.draft !== true))
  if (!publishPosts.length) return
  writeFileSync(`./${outputFolder}/${page}`, generateRss(config, publishPosts, page))

  for (const tag of Object.keys(tagData)) {
    const filteredPosts = publishPosts.filter((post) => post.tags.map((t) => slug(t)).includes(tag))
    if (filteredPosts.length === 0) continue

    const rss = generateRss(config, filteredPosts, `tags/${tag}/${page}`)
    const rssPath = path.join(outputFolder, 'tags', tag)
    mkdirSync(rssPath, { recursive: true })
    writeFileSync(path.join(rssPath, page), rss)
  }
}

const rss = () => {
  generateRSS(siteMetadata, allBlogs)
  console.log('RSS feed generated...')
}
export default rss
