import Link from '@/components/Link'
import { topicFor } from '@/data/topics'
import tagData from 'app/blog-tag-data.json'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'AI Engineering Topics',
  description:
    'Browse Ylang Labs articles by topic, including AI agents, RAG, security and model evaluation.',
  url: '/tags',
})

export default async function Page() {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])
  return (
    <section className="py-12">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">AI Engineering Topics</h1>
      <ul className="mt-8 divide-y divide-gray-200 dark:divide-gray-700">
        {sortedTags.map((tag) => {
          const { title, description } = topicFor(tag)
          return (
            <li key={tag} className="py-6">
              <h2 className="text-2xl font-bold tracking-tight">
                <Link href={`/tags/${tag}`} className="hover:underline">
                  {title}
                </Link>
                <span className="ml-3 text-sm font-medium text-secondary-700 dark:text-secondary-400">
                  {tagCounts[tag]} {tagCounts[tag] === 1 ? 'article' : 'articles'}
                </span>
              </h2>
              <p className="mt-2 max-w-2xl text-gray-600 dark:text-gray-400">{description}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
