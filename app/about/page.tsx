import { Company, allCompanies } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import CompanyLayout from '@/layouts/CompanyLayout'
import { coreContent } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'About Ylang Labs',
  description:
    'Learn how our Philippines-based open source community helps students and engineers build AI tools and share what they learn.',
  url: '/about',
})

export default function Page() {
  const company = allCompanies.find((p) => p.slug === 'default') as Company
  const mainContent = coreContent(company)

  return (
    <>
      <CompanyLayout content={mainContent}>
        <MDXLayoutRenderer code={company.body.code} />
      </CompanyLayout>
    </>
  )
}
