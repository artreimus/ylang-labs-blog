import ProjectListLayout from '@/layouts/ProjectListLayout'
import { projects } from 'app/catalog'
import { genPageMetadata } from 'app/seo'
import { PROJECTS_PER_PAGE } from '@/components/lib/pagination'

export const metadata = genPageMetadata({
  title: 'Open Source AI Projects',
  description:
    'Explore working AI applications, from research assistants to diagram generators, with demos, source code and setup instructions.',
  url: '/projects',
})

export default function ProjectsPage() {
  const pageNumber = 1
  const pagination = {
    currentPage: pageNumber,
    totalPages: Math.ceil(projects.length / PROJECTS_PER_PAGE),
  }

  return <ProjectListLayout projects={projects} pagination={pagination} title="All Projects" />
}
