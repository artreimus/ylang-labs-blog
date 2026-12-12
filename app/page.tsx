import { posts, projects } from './catalog'
import Main from './Main'

const MAX_DISPLAY = 5

export default function Page() {
  return (
    <Main
      posts={posts.slice(0, MAX_DISPLAY)}
      projects={projects.slice(0, MAX_DISPLAY)}
      hasMorePosts={posts.length > MAX_DISPLAY}
      hasProjects={projects.length > 0}
      basePath={process.env.BASE_PATH || ''}
    />
  )
}
