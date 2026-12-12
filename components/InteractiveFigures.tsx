'use client'
import dynamic from 'next/dynamic'
export const DspyWorkflowDiagram = dynamic(
  () => import('./blogs/dspy-programming-not-prompting-your-lms/DspyWorkflowDiagram')
)
export const DspyVsTraditionalDiagram = dynamic(
  () => import('./blogs/dspy-programming-not-prompting-your-lms/DspyVsTraditionalDiagram')
)
export const CompleteDspyEcosystemDiagram = dynamic(
  () => import('./blogs/dspy-programming-not-prompting-your-lms/CompleteDspyEcosystemDiagram')
)
export const RAGTriad = dynamic(
  () => import('./blogs/rag-triad-building-trust-in-rag-through-systematic-evaluation/RAGTriad')
)
export const SchemasAsAPIDialectsDiagram = dynamic(
  () => import('./blogs/building-reliable-llm-workflows-with-pydantic/SchemasAsAPIDialectsDiagram')
)
export const HighLevelArchitectureDiagram = dynamic(
  () =>
    import(
      './blogs/a-deep-dive-into-deepseek-r1-the-open-source-challenger-using-reinforcement-learning/HighLevelArchitectureDiagram'
    )
)
export const TrainingPipelineDiagram = dynamic(
  () =>
    import(
      './blogs/a-deep-dive-into-deepseek-r1-the-open-source-challenger-using-reinforcement-learning/TrainingPipelineDiagram'
    )
)
export const BenchmarkChart = dynamic(
  () =>
    import(
      './blogs/a-deep-dive-into-deepseek-r1-the-open-source-challenger-using-reinforcement-learning/BenchmarkChart'
    )
)
export const AgentToolsFlow = dynamic(
  () => import('./blogs/key-elements-of-multi-agent-systems/AgentToolsFlows')
)
export const MultiAgentCollaboration = dynamic(
  () => import('./blogs/key-elements-of-multi-agent-systems/MultiAgentCollaboration')
)
export const AgentMemory = dynamic(
  () => import('./blogs/key-elements-of-multi-agent-systems/AgentMemory')
)
export const MemoryArchitecture = dynamic(
  () => import('./blogs/context-engineering-for-ai-agents/MemoryArchitecture')
)
export const ProcessFlow = dynamic(
  () => import('./blogs/context-engineering-for-ai-agents/ProcessFlow')
)
export const HtmlMarkdownArtifactExperience = dynamic(
  () =>
    import(
      './blogs/the-unreasonable-effectiveness-of-html-for-agent-output/HtmlMarkdownArtifactExperience'
    )
)
export const XllmBenchmarkCharts = dynamic(
  () => import('./blogs/xllm-cluster-architecture-ai-inference/XllmBenchmarkCharts')
)
export const AbliterationRefusalChart = dynamic(() =>
  import('./blogs/abliteration-explained/AbliterationCharts').then(
    (mod) => mod.AbliterationRefusalChart
  )
)
export const AbliterationEngagementChart = dynamic(() =>
  import('./blogs/abliteration-explained/AbliterationCharts').then(
    (mod) => mod.AbliterationEngagementChart
  )
)
