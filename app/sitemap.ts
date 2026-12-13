import { MetadataRoute } from 'next'
import { allBlogs, allProjects } from 'contentlayer/generated'
import { profiles } from './authors/profiles'
import tagData from './blog-tag-data.json'
import siteMetadata from '@/data/siteMetadata'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl

  const blogRoutes = allBlogs
    .filter((post) => !post.draft)
    .map((post) => ({
      url: `${siteUrl}/${post.path}`,
      lastModified: post.lastmod || post.date,
    }))

  const projectRoutes = allProjects
    .filter((project) => !project.draft)
    .map((project) => ({
      url: `${siteUrl}/${project.path}`,
      lastModified:
        project.lastmod && project.lastmod > project.date ? project.lastmod : project.date,
    }))

  const routes = [
    '',
    'blogs',
    'projects',
    'tags',
    'about',
    'contact-us',
    'legal',
    ...profiles.map(({ author }) => `authors/${author.slug}`),
    ...Object.keys(tagData).map((tag) => `tags/${tag}`),
  ]
  return [
    ...routes.map((route) => ({ url: `${siteUrl}/${route}` })),
    ...blogRoutes,
    ...projectRoutes,
  ]
}
