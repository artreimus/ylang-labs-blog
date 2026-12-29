import { imageSource } from '@/data/media'
import { notFound } from 'next/navigation'
import Image from '@/components/Image'
import Link from '@/components/Link'
import { genPageMetadata, JsonLd } from 'app/seo'
import { profiles, authorUrl, authorSchema } from '../profiles'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return profiles.map(({ author }) => ({ slug: author.slug }))
}

async function getProfile(params: Props['params']) {
  const { slug } = await params
  return profiles.find(({ author }) => author.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props) {
  const { author } = await getProfile(params)
  return genPageMetadata({
    title: `${author.name} – Articles and Projects`,
    description: `Read AI engineering articles and explore open source projects by ${author.name} at Ylang Labs.`,
    url: authorUrl(author.slug),
  })
}

export default async function ProfilePage({ params }: Props) {
  const { author, works } = await getProfile(params)
  const links = [
    ['GitHub', author.github],
    ['LinkedIn', author.linkedin],
    ['X', author.twitter],
  ] as const
  return (
    <div className="mx-auto max-w-3xl py-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          mainEntity: {
            ...authorSchema(author),
            jobTitle: author.occupation,
            sameAs: links.map(([, url]) => url).filter(Boolean),
          },
        }}
      />
      <header className="flex items-center gap-5">
        {author.avatar && (
          <Image
            src={imageSource(author.avatar)}
            alt=""
            width={88}
            height={88}
            className="h-16 w-16 rounded-full sm:h-20 sm:w-20"
          />
        )}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{author.name}</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">{author.occupation}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-sm font-medium">
            {links.map(
              ([label, url]) =>
                url && (
                  <Link key={label} href={url} className="hover:underline">
                    {label}
                  </Link>
                )
            )}
          </div>
        </div>
      </header>
      {(['Blog', 'Project'] as const).map((type) => {
        const items = works.filter((item) => item.type === type)
        if (!items.length) return null
        return (
          <section key={type} className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">
              {type === 'Blog' ? 'Articles' : 'Projects'}
            </h2>
            <ul className="mt-4 divide-y divide-gray-200 dark:divide-gray-700">
              {items.map((item) => (
                <li key={item.path} className="py-3">
                  <Link href={`/${item.path}`} className="font-medium hover:underline">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
