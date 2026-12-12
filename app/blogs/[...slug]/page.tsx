import 'css/prism.css'
import RelatedPosts from '@/components/RelatedPosts'
import { authorSchema } from 'app/authors/profiles'
import { JsonLd } from 'app/seo'
import 'katex/dist/katex.css'

import { assetUrl } from '@/data/media'
import { components } from '@/components/MDXComponents'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { sortPosts, coreContent, allCoreContent } from 'pliny/utils/contentlayer'
import { allBlogs, allAuthors } from 'contentlayer/generated'
import type { Authors, Blog } from 'contentlayer/generated'
import PostSimple from '@/layouts/PostSimple'
import PostLayout from '@/layouts/PostLayout'
import PostBanner from '@/layouts/PostBanner'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { notFound } from 'next/navigation'

const defaultLayout = 'PostBanner'
const layouts = {
  PostSimple,
  PostLayout,
  PostBanner,
}

const publishedBlogs = allBlogs.filter((post) => !post.draft)

function imageListFor(post: Blog): string[] {
  if (typeof post.images === 'string') return [post.images]
  return post.images?.length ? post.images : [siteMetadata.socialBanner]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const resolvedParams = await params
  const slug = resolvedParams.slug.join('/')
  const post = publishedBlogs.find((p) => p.slug === slug)
  if (!post) return notFound()
  const authorList = post.authors || ['default']
  const authorDetails = authorList.map((author) => {
    const authorResults = allAuthors.find((p) => p.slug === author)
    return coreContent(authorResults as Authors)
  })

  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  const authors = authorDetails.map((author) => author.name)
  const imageList = imageListFor(post)
  const ogImages = imageList.map((img) => new URL(assetUrl(img), siteMetadata.siteUrl).href)

  const postUrl = `${siteMetadata.siteUrl}/${post.path}`

  return {
    title: post.seoTitle?.trim() || post.title,
    description: post.summary,
    alternates: {
      canonical: post.canonicalUrl || postUrl,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: siteMetadata.title,
      locale: 'en_US',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: postUrl,
      images: ogImages,
      authors: authors.length > 0 ? authors : [siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: ogImages,
    },
  }
}

export const generateStaticParams = async () => {
  return publishedBlogs.map((p) => ({ slug: p.slug.split('/').map((name) => decodeURI(name)) }))
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const resolvedParams = await params
  const slug = resolvedParams.slug.join('/')
  const sortedCoreContents = allCoreContent(sortPosts(publishedBlogs))
  const postIndex = sortedCoreContents.findIndex((p) => p.slug === slug)
  if (postIndex === -1) {
    return notFound()
  }

  const prev = sortedCoreContents[postIndex + 1]
  const next = sortedCoreContents[postIndex - 1]
  const post = publishedBlogs.find((p) => p.slug === slug) as Blog
  if (!post) return notFound()
  const authorList = post.authors || ['default']
  const authorDetails = authorList.map((author) => {
    const authorResults = allAuthors.find((p) => p.slug === author)
    return coreContent(authorResults as Authors)
  })
  const mainContent = { ...coreContent(post), images: imageListFor(post).map(assetUrl) }
  const jsonLd = {
    ...post.structuredData,
    image: new URL(assetUrl(post.structuredData.image), siteMetadata.siteUrl).href,
    mainEntityOfPage: post.canonicalUrl || post.structuredData.url,
    publisher: { '@type': 'Organization', name: siteMetadata.title, url: siteMetadata.siteUrl },
    author: authorDetails.map(authorSchema),
  }

  const Layout = layouts[post.layout || defaultLayout]

  return (
    <>
      <JsonLd data={jsonLd} />
      <Layout content={mainContent} authorDetails={authorDetails} next={next} prev={prev}>
        <MDXLayoutRenderer code={post.body.code} components={components} toc={post.toc} />
        <RelatedPosts post={post} />
      </Layout>
    </>
  )
}
