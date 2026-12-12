import { topicFor } from '@/data/topics'
import { slug } from 'github-slugger'
import { sortPosts } from 'pliny/utils/contentlayer'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { allBlogs } from 'contentlayer/generated'
import tagData from 'app/blog-tag-data.json'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const resolvedParams = await params
  const tag = resolvedParams.tag
  return genPageMetadata({
    ...topicFor(tag),
    url: `/tags/${tag}`,
    alternates: {
      types: {
        'application/rss+xml': `${siteMetadata.siteUrl}/tags/${tag}/feed.xml`,
      },
    },
  })
}

export const generateStaticParams = async () => {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const paths = tagKeys.map((tag) => ({
    tag,
  }))
  return paths
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const resolvedParams = await params
  const tag = resolvedParams.tag
  const filteredPosts = sortPosts(
    allBlogs.filter(
      (post) => !post.draft && post.tags && post.tags.map((t) => slug(t)).includes(tag)
    )
  )
  if (filteredPosts.length === 0) {
    return notFound()
  }
  return <ListLayout activeTag={tag} posts={filteredPosts} {...topicFor(tag)} />
}
