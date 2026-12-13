import { allAuthors, allBlogs, allProjects, type Authors } from 'contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'

// Only publish profiles for people credited on public work.
const published = [...allBlogs, ...allProjects]
  .filter((item) => !item.draft)
  .sort((a, b) => b.date.localeCompare(a.date))

export const profiles = allAuthors
  .map((author) => ({
    author,
    works: published.filter((item) => (item.authors ?? ['default']).includes(author.slug)),
  }))
  .filter(({ works }) => works.length > 0)

export function authorUrl(slug: string) {
  return `${siteMetadata.siteUrl}/authors/${slug}`
}

export function authorSchema(author: Pick<Authors, 'name' | 'slug'>) {
  return { '@type': 'Person', name: author.name, url: authorUrl(author.slug) }
}
