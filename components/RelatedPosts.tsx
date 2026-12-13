import { slug } from 'github-slugger'
import tagData from 'app/blog-tag-data.json'
import Link from '@/components/Link'
import { allBlogs, type Blog } from 'contentlayer/generated'

export default function RelatedPosts({ post }: { post: Blog }) {
  // Prefer articles that link back to this one, then shared specialist topics.
  const counts: Record<string, number> = tagData
  const related = allBlogs
    .filter((item) => !item.draft && item.slug !== post.slug)
    .map((item) => ({
      item,
      score: item.tags.reduce(
        (score, tag) => {
          if (!post.tags.includes(tag)) return score
          // A shared niche topic is stronger evidence than a site-wide category.
          return tag === 'AI/ML' ? score : score + 1 / (counts[slug(tag)] || 1)
        },
        item.body.raw.includes(`(/blogs/${post.slug})`) ? 1 : 0
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
    .slice(0, 3)
  if (!related.length) return null
  return (
    <aside
      aria-label="Related articles"
      className="mt-12 border-t border-gray-200 pt-6 dark:border-gray-700"
    >
      <h2>Related articles</h2>
      <ul>
        {related.map(({ item }) => (
          <li key={item.slug}>
            <Link href={`/blogs/${item.slug}`}>{item.title}</Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
