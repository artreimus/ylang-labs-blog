const topics: Record<string, { title: string; description: string }> = {
  'model-training': {
    title: 'Language Model Training',
    description:
      'See how pretraining, fine-tuning and reinforcement learning shape model behavior and how researchers study those changes.',
  },
  'llm-workflows': {
    title: 'LLM Workflows',
    description:
      'Build language model workflows with DSPy and Pydantic, from prompt optimization to validating structured output.',
  },
  agents: {
    title: 'AI Agents',
    description:
      'Learn how agents choose tools, manage memory and coordinate work. Compare ways to run them locally or in the cloud.',
  },
  aiml: {
    title: 'AI and Machine Learning',
    description:
      'Follow a language model from training through inference and see how engineers turn models into applications.',
  },
  'ai-evaluation': {
    title: 'AI Evaluation',
    description:
      'Choose evaluation methods for language models, test retrieval quality and use failures to improve agent workflows.',
  },
  rag: {
    title: 'Retrieval-Augmented Generation (RAG)',
    description:
      'Prepare documents for retrieval, measure whether answers follow the evidence and spot risks in retrieval pipelines.',
  },
  'context-engineering': {
    title: 'Context Engineering',
    description:
      'Explore how agents select, compress and store information to make the most of a limited context window.',
  },
  cloud: {
    title: 'Cloud Infrastructure',
    description: 'Compare managed agent services and learn how to deploy an AI assistant on AWS.',
  },
  'generative-ai': {
    title: 'Generative AI',
    description:
      'Explore how generative models serve requests and how developers turn model outputs into usable software.',
  },
  security: {
    title: 'AI Security',
    description:
      'Study prompt injection, instruction priority and the risks of connecting language models to external tools and data.',
  },
}

export function topicFor(tag: string) {
  const title = tag.replaceAll('-', ' ')
  return topics[tag] ?? { title, description: `Explore Ylang Labs articles on ${title}.` }
}
