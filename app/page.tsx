import { posts, projects } from './catalog'
import siteMetadata from '@/data/siteMetadata'
import { JsonLd } from './seo'
import Main from './Main'

const MAX_DISPLAY = 5

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteMetadata.title,
          url: siteMetadata.siteUrl,
        }}
      />
      <Main
        posts={posts.slice(0, MAX_DISPLAY)}
        projects={projects.slice(0, MAX_DISPLAY)}
        hasMorePosts={posts.length > MAX_DISPLAY}
        hasProjects={projects.length > 0}
        basePath={process.env.BASE_PATH || ''}
      />
    </>
  )
}
