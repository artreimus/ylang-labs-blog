import BlogCardLayout from '@/layouts/BlogCardLayout'
import { posts } from 'app/catalog'
import { genPageMetadata } from 'app/seo'
import { BLOGS_PER_PAGE } from '@/components/lib/pagination'

export const metadata = genPageMetadata({
  title: 'AI Engineering Blog',
  description:
    'Read practical guides to AI agents, language model training, retrieval, inference and evaluation.',
  url: '/blogs',
})

export default function BlogPage() {
  const pageNumber = 1
  const pagination = {
    currentPage: pageNumber,
    totalPages: Math.ceil(posts.length / BLOGS_PER_PAGE),
  }

  return <BlogCardLayout posts={posts} pagination={pagination} title="All Posts" />
}
