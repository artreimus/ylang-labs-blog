import TOCInline from 'pliny/ui/TOCInline'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import { imageSource, manifest } from '@/data/media'
import type { ImageProps } from 'next/image'
import Image from './Image'
import CustomLink from './Link'
import TableWrapper from './TableWrapper'
import DiagramDisplay from './DiagramDisplay'
import Callout from './Callout'
import MdxPre from './MdxPre'
import MermaidDiagram from './MermaidDiagram'

import {
  DspyWorkflowDiagram,
  DspyVsTraditionalDiagram,
  CompleteDspyEcosystemDiagram,
  RAGTriad,
  SchemasAsAPIDialectsDiagram,
  HighLevelArchitectureDiagram,
  TrainingPipelineDiagram,
  BenchmarkChart,
  AgentToolsFlow,
  MultiAgentCollaboration,
  AgentMemory,
  MemoryArchitecture,
  ProcessFlow,
  HtmlMarkdownArtifactExperience,
  XllmBenchmarkCharts,
  AbliterationRefusalChart,
  AbliterationEngagementChart,
} from './InteractiveFigures'
import {
  ChatHistoryFlow,
  MemorySectionsFlow,
  MemoryFlowDiagram,
  InnerThoughtsFlow,
  HeartbeatFlow,
  SelfEditingMemoryFlow,
  ContextCompilationFlow,
  SearchRetrievalFlow,
  CompressionFlow,
  SessionStateFlow,
  ComplexTaskFlow,
  ResourceUtilizationFlow,
} from './blogs/memgpt-llms-as-operating-systems/index'
import DiagramSubtitle from './DiagramSubtitle'
import KnowledgeDistillationCircles from './blogs/a-deep-dive-into-deepseek-r1-the-open-source-challenger-using-reinforcement-learning/KnowledgeDistillationCircles'

export const components: MDXComponents = {
  // Pliny measures local Markdown images. Prebuilt images carry their dimensions here.
  img: ({ src, alt, ...props }) => {
    const entry = typeof src === 'string' ? manifest[src] : undefined
    if (entry?.width && entry.height && typeof src === 'string') {
      return (
        <Image
          alt={alt ?? ''}
          src={imageSource(src)}
          width={entry.width}
          height={entry.height}
          sizes="(min-width: 1280px) 1024px, (min-width: 768px) 720px, calc(100vw - 2rem)"
        />
      )
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ''} {...props} />
  },
  Image: ({ src, alt, ...props }: ImageProps) => (
    <Image
      sizes="(min-width: 1280px) 1024px, (min-width: 768px) 720px, calc(100vw - 2rem)"
      alt={alt}
      {...props}
      src={typeof src === 'string' ? imageSource(src) : src}
    />
  ),
  TOCInline,
  a: CustomLink,
  pre: MdxPre,
  table: TableWrapper,
  BlogNewsletterForm,
  DiagramSubtitle,
  DiagramDisplay,
  Callout,
  MermaidDiagram,
  KnowledgeDistillationCircles,
  DspyWorkflowDiagram,
  DspyVsTraditionalDiagram,
  CompleteDspyEcosystemDiagram,
  RAGTriad,
  SchemasAsAPIDialectsDiagram,
  HighLevelArchitectureDiagram,
  TrainingPipelineDiagram,
  BenchmarkChart,
  AgentToolsFlow,
  MultiAgentCollaboration,
  AgentMemory,
  MemoryArchitecture,
  ProcessFlow,
  HtmlMarkdownArtifactExperience,
  XllmBenchmarkCharts,
  AbliterationRefusalChart,
  AbliterationEngagementChart,
  ChatHistoryFlow,
  MemorySectionsFlow,
  MemoryFlowDiagram,
  InnerThoughtsFlow,
  HeartbeatFlow,
  SelfEditingMemoryFlow,
  ContextCompilationFlow,
  SearchRetrievalFlow,
  CompressionFlow,
  SessionStateFlow,
  ComplexTaskFlow,
  ResourceUtilizationFlow,
}
