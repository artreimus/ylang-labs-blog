import { formatDate } from 'pliny/utils/formatDate'
import { topicFor } from '@/data/topics'
import type { Blog } from 'contentlayer/generated'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/blog-tag-data.json'

interface ListLayoutProps {
  posts: Blog[]
  title: string
  description: string
  activeTag: string
}

export default function ListLayoutWithTags({
  posts,
  title,
  description,
  activeTag,
}: ListLayoutProps) {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])

  return (
    <>
      <div>
        <div className="pb-6 pt-6">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">{description}</p>
          )}
        </div>
        <div className="flex lg:space-x-16">
          <div className="hidden h-full max-h-screen min-w-[280px] max-w-[280px] flex-wrap overflow-auto rounded bg-gray-50 pt-5 shadow-md dark:bg-gray-900/70 dark:shadow-gray-800/40 lg:flex">
            <div className="px-6 py-4">
              <Link
                href="/tags"
                className="font-bold uppercase text-gray-700 hover:underline dark:text-gray-300"
              >
                All topics
              </Link>
              <ul>
                {sortedTags.map((tag) => (
                  <li key={tag} className="my-3">
                    <Link
                      href={`/tags/${tag}`}
                      aria-current={activeTag === tag ? 'page' : undefined}
                      className="text-sm font-medium text-gray-600 hover:underline aria-[current=page]:font-bold aria-[current=page]:text-primary-800 dark:text-gray-300 dark:aria-[current=page]:text-primary-400"
                    >
                      {topicFor(tag).title} ({tagCounts[tag]})
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <ul>
              {posts.map((post) => {
                const { path, date, title, summary, tags } = post
                return (
                  <li key={path} className="py-5">
                    <article className="flex flex-col space-y-2 xl:space-y-0">
                      <dl>
                        <dt className="sr-only">Published on</dt>
                        <dd className="text-base font-medium leading-6 text-gray-500 dark:text-gray-400">
                          <time dateTime={date} suppressHydrationWarning>
                            {formatDate(date, siteMetadata.locale)}
                          </time>
                        </dd>
                      </dl>
                      <div className="space-y-3">
                        <div>
                          <h2 className="text-2xl font-bold leading-8 tracking-tight">
                            <Link href={`/${path}`} className="text-gray-900 dark:text-gray-100">
                              {title}
                            </Link>
                          </h2>
                          <div className="flex flex-wrap">
                            {tags?.map((tag) => <Tag key={tag} text={tag} />)}
                          </div>
                        </div>
                        <div className="prose max-w-none text-gray-500 dark:text-gray-400">
                          {summary}
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
