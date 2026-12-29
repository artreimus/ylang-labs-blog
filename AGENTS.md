# AGENTS.md

## Scope

These instructions apply to the entire `ylang-labs-blog` repository.

This repo is the Ylang Labs content platform: a Next.js App Router site backed by Contentlayer MDX content for AI engineering blogs, project showcases, authors, and company metadata. Treat the live codebase as the source of truth and keep changes scoped to the requested content, component, or configuration surface.

## Required First Steps

- Check relevant local skills before starting. For this repo, prefer:
  - `blog-topic-research` when asked to research Hacker News, Twitter/X, Reddit, or other current technical discourse for Ylang Labs blog topic ideas.
  - `content-calendar-management` when asked to use GitHub Issues/Projects as the editorial calendar, create content briefs, schedule posts/projects/social content, or audit planned work.
  - `blog-publishing-workflow` when asked to turn a blog idea or draft into a complete post with optional artwork, blog assets, social copy, and PR publication.
  - `blog-writing-guide` as the primary Ylang Labs writing, rewriting, editing, and editorial review standard for blog posts.
  - `blog-factuality-review` when asked to review, critique, fact-check, validate, or assess publication readiness for Ylang Labs blog drafts.
  - `blog-media-storage` for local media overrides, responsive static delivery, offline recovery and pre-publication checks for posts and projects.
  - `blog-mdx-authoring` for creating or structuring new blog posts.
  - `oil-painting-image-generator` for oil-painting-style generated artwork and normal generated blog cover artwork, `cardImage.png`, `blogHeader.png`, and source artwork unless the user explicitly requests a different cover style.
  - `blog-oil-logo-art` for reusable cover packages that combine an oil-painting source, an official technology logo overlay, Ylang watermarking, and final card/header/post crops.
  - `blog-image-cropper` for preparing `cardImage.png` and `blogHeader.png` from generated or provided source artwork.
  - `technical-blog-image-generator` when asked to create section images, inline technical diagrams, architecture plates, process maps, or image-generation prompts for technical visuals. Use it for cover/card/header assets only when the user explicitly requests a technical-diagram cover.
  - `blueprint-image-generator` when asked for blueprint, engineering drawing, CAD sheet, patent plate, orthographic, exploded-view, or white-line-on-blue generated images.
  - `blue-terminal-ascii-image-generator` when asked for blue terminal, ASCII-like, dot-matrix, CRT, monospace glyph, or command-line poster generated images.
  - `technical-blog-image-review` when asked to independently review generated technical blog images for factuality, technical accuracy, readability, crop safety, or design quality.
  - `blog-social-copy` when asked for social copy tied to a post or project.
  - `anthropic-style-writing` alongside `blog-writing-guide` for AI research and technical explainers, or when explicitly asked for an Anthropic-like voice. Use its connected, evidence-led explanation style without copying prose or implying affiliation.
- Repo-owned skills live under `.agents/skills/<name>/SKILL.md`. Use clear kebab-case names in the form `<domain>-<job>[-<artifact-or-mode>]`, avoid abbreviations such as `gen`, and keep the directory name aligned with the `name:` frontmatter.
- Do not rename lockfile-managed imported skills unless intentionally forking them. When renaming a skill, update its directory, `name:` frontmatter, cross-skill references, and this skill list in the same change.
- Research before planning. Inspect the current files, schemas, layouts, and local docs before writing a plan or changing code.
- For autonomous trend/topic research, use Codex's available Exa MCP search tool when present. Do not add repo-level Exa SDK dependencies or `EXA_API_KEY` wiring unless the user asks for a standalone scheduled script outside Codex.
- When a library detail is unclear, use Context7 for current docs. If Context7 is insufficient, use web search and cite external sources in the final answer.
- Never create a git commit unless explicitly asked. If asked to commit, include only task-related files and exclude temporary plans, scratch files, generated support notes, local-only `refs/` materials, and unrelated dirty files.
- Preserve unrelated work. This repo may have generated or user-owned changes in the checkout; do not revert or stage them unless the user asks.

## Commands

- Install dependencies with `pnpm install`.
- Start local development with `pnpm dev`.
- Build with `pnpm build`. Run `node scripts/check-seo.mjs` against the production build to verify metadata, headings, internal links and sitemap reachability.
- Serve a production build with `pnpm serve`.
- Lint with `pnpm lint`.
- Run unit tests with `pnpm test:unit`.
- Analyze bundle output with `pnpm analyze`.
- Check delivery media with `pnpm assets:check`. Use `--strict` on the clean release checkout.
- Restore original sources only when needed with `pnpm assets:pull --from <offline-backup> --slug <slug>`.
- Generate reviewed media locally with `pnpm assets:sync --slug <slug>`. Use `--site` for the tracked portraits and About logo.

Use `pnpm` because `package.json` pins `pnpm@9.12.2`. Do not switch package managers or edit lockfiles manually.

## Architecture

- `app/` contains Next.js App Router routes, metadata, sitemap/robots, API routes, and generated tag-count JSON files.
- `components/` contains shared UI, MDX components, hooks, shadcn-style primitives under `components/ui/`, and blog-specific interactive diagrams under `components/blogs/<slug>/`.
- `layouts/` contains page and content templates for blog posts, projects, authors, company pages, and listings.
- `data/` is the Contentlayer content root:
  - `data/blogs/*.mdx` for blog posts.
  - `data/projects/*.mdx` for project showcases.
  - `data/authors/*.mdx` for author profiles.
  - `data/company/*.mdx` for company metadata.
  - `data/siteMetadata.js`, `data/headerNavLinks.ts`, and `data/references-data.bib` for global site data.
- `data/media-manifest.json` records original SHA-256 hashes, byte counts and dimensions separately from the WebP variants and JPEG previews. `data/media.js` resolves published media on the server.
- `public/static/images/` contains local overrides and Git-managed site assets. The paths below are used for authoring.
  - `public/static/images/blogs/<slug>/` for blog artwork and figures.
  - `public/static/images/projects/<slug>/` for project screenshots, demos, and diagrams.
- `assets/static/images/` holds Git-managed originals for author portraits and the About logo. Keep their existing `/static/images/...` paths in MDX.
- `public/media/` holds the reviewed content-addressed WebPs, social JPEGs and videos shipped by the static CDN.
- `contentlayer.config.ts` defines the canonical content schemas, computed fields, MDX plugin pipeline, tag JSON generation, and search-index generation.
- `DESIGN.md` documents the Ylang Labs design system. Follow it for colors, typography, dark mode, spacing, cards, and editorial tone.

## Media storage and publication

Read [the media guide](docs/media-and-development.md) and use [blog-media-storage](.agents/skills/blog-media-storage/SKILL.md) when working with media.

- Keep absolute site paths in MDX. A clean checkout serves published media directly without credentials. Restart development after editing local sources.
- Keep backups outside the public tree. The source folders ignore new blog and project rasters and videos. Keep SVGs in Git.
- Before publication, inspect `pnpm assets:check --slug <slug>`, sync only the reviewed non-draft slug, then run `pnpm assets:check --strict`. Never publish private drafts, unrelated media or working masters.
- Include matching manifest entries and reviewed `public/media/` files with the MDX. Check for obsolete variants and shared references. CI and deployments validate the package without uploads. Keep existing Blob objects and deployment history.
- Use `imageSource` server-side and pass its result to the shared Image component. Keep responsive images, video sources and posters off Blob and `/_next/image`. Use `socialUrl` for metadata.

## Contentlayer Contracts

Content is discovered from `data` via Contentlayer. Update `contentlayer.config.ts` first if a new field is required; do not rely on undeclared frontmatter.

Computed fields common to blogs, projects, authors, and company docs include:

- `readingTime`
- `slug`
- `path`
- `filePath`
- `toc`

The build also writes:

- `app/blog-tag-data.json`
- `app/project-tag-data.json`
- `public/search.json` when kbar search is enabled

These files may change after a build. Treat unrelated pre-existing generated changes carefully.

## Blog Standards

Blog posts live in `data/blogs/<slug>.mdx`. Use kebab-case slugs and match the asset folder name exactly.

When asked to create or update a blog post, work in this repository's existing checkout. Create or switch to a dedicated branch in the same checkout, using a clear name such as `blog/<slug>` or `codex/blog-<slug>`, and preserve unrelated dirty files by staging only task-owned paths. Do not create or use a separate worktree unless the user explicitly asks for one. If the current checkout cannot switch branches safely because local changes would be overwritten, stop and ask the user how to proceed instead of automatically moving the work to another worktree.

Required or strongly expected blog frontmatter:

```mdx
---
title: 'Post Title'
date: 'YYYY-MM-DD'
tags: ['AI/ML', 'Agents']
draft: false
summary: 'Short listing and SEO summary.'
tldr: |
  - Key takeaway one.
  - Key takeaway two.
authors: ['arthur-reimus']
cardImage: '/static/images/blogs/<slug>/cardImage.png'
images: ['/static/images/blogs/<slug>/blogHeader.png']
imageTheme: 'white'
layout: 'PostBanner'
---
```

Supported blog fields are defined in `contentlayer.config.ts`: `title`, `seoTitle`, `date`, `tags`, `lastmod`, `draft`, `summary`, `tldr`, `images`, `cardImage`, `imageTheme`, `authors`, `layout`, `bibliography`, and `canonicalUrl`.

Blog layout options:

- `PostBanner` is the default route layout and the preferred layout for polished Ylang Labs articles. It uses `images[0]` as the banner and renders `tldr` or `summary` as "Key Takeaways".
- `PostLayout` is a two-column article layout with author/tag sidebar and a TLDR callout from `summary`.
- `PostSimple` is for simpler, text-focused posts.

Blog asset standards:

- Prepare local overrides in `public/static/images/blogs/<slug>/`.
- Use `cardImage.png` for listing/card thumbnails.
- Use `blogHeader.png` for the post banner.
- Use `source-artwork.png` as the reusable master artwork for generated/cropped blog art. Keep it square (`1:1`), ideally `1536x1536` or larger when the generation tool allows it, unless the user explicitly requests another source format.
- Use descriptive names for inline images, diagrams, and figures.
- Reference images with absolute public paths such as `/static/images/blogs/<slug>/diagram.png`.
- For generated cover/card/header art, create the source artwork with `oil-painting-image-generator` first unless the user explicitly asks for another cover style.
- For generated/cropped blog art, derive `cardImage.png` and `blogHeader.png` from the square `source-artwork.png`; `cardImage.png` should be `1080x1920` and `blogHeader.png` should be `1260x700` unless the user explicitly asks otherwise.
- For section-level diagrams, architecture plates, process maps, and inline technical figures, use `technical-blog-image-generator`.
- When benchmarks, time-series data, or multi-series comparisons are central to a post, add a chart when it materially improves comprehension. Prefer repo-native shadcn chart components backed by Recharts for responsive, interactive quantitative visuals; include the exact source conditions, an accessible text or table fallback, light and dark mode support, and clear caveats when results are not directly comparable.
- Use generated raster images for conceptual explanation and editorial context, not as the source of truth for exact benchmark values. Keep exact numbers, axes, labels, and citations in repo-native charts, MDX text, or captions.
- Do not create SVG/vector/code-native image sources unless the user explicitly asks for manual vector work.

Blog writing standards:

- The publication focuses on AI engineering, agents, LLM systems, RAG, evaluation, ML infrastructure, and practical implementation lessons.
- Use `blog-writing-guide` as the primary editorial standard. For AI research and technical explainers, pair it with `anthropic-style-writing`: calm, connected, precise prose that introduces concepts progressively and remains understandable to an intelligent beginner.
- Retain The Pragmatic Engineer's practical specificity for engineering stories: named systems, operational constraints, evidence, and tradeoffs. Use first-person experience only when supported by the author's actual work. Editorial references guide the approach; do not copy prose, impersonate an author, or invent experiments.
- In process explainers, build the explanation around one central question and the system's causal sequence. Introduce the core loop before its advanced variants, and explain what each stage receives, changes, and passes to the next. A process can supply the story; a fictional running project is optional.
- Prefer connected paragraphs of roughly 2–5 sentences, a small number of main sections, and subsections with distinct jobs. Avoid automatic paragraph breaks at every contrast, one-sentence fragments, numbered micro-chapters, or optional panels that contain prerequisites for understanding the main text.
- Define terms and acronyms before relying on them, including in takeaways, figures, and captions. Prefer a brief example of the mechanism itself, such as a parameter update, over an unrelated domain analogy. Do not add a recurring scenario solely to make the article seem original.
- Keep the article self-contained and original. For standalone explainers, default to a final `## References` section for source and inspiration links, retain named attribution where a claim needs it, and keep a source-to-claim map in `refs/<slug>/README.md`. Follow explicit inline-citation or bibliography requirements when applicable.
- Place each diagram beside the mechanism it explains, after introducing its vocabulary. Give it one teaching job, a concise caption, useful alt text, and readable desktop/mobile sizing. Conceptual generated art should not carry exact benchmark evidence. See `blog-writing-guide` for the full writing and visual rubric.
- Make titles, summaries, TLDR bullets, and openings convey the central question or strongest defensible payoff. Direct explanatory titles are appropriate for technical guides; use a bolder claim or contrast when the article establishes it.
- Ambition must remain evidence-backed. Every bold title, hook, or claim needs support from a mechanism, example, number, tradeoff, caveat, source, or implementation detail in the article.
- Default blog posts to 5 minutes or less unless the user explicitly asks for or approves a longer post. If a topic needs more depth, narrow the scope, split follow-up posts, or confirm the longer format before drafting past the default.
- Prefer concrete technical explanations, architecture diagrams, examples, and citations over generic marketing prose.
- Use post-type structures rather than one universal article template:
  - Engineering deep dive: problem, mechanism, architecture, tradeoffs, failure modes, practical application, references.
  - Migration/build story: outcome metrics, old system, constraints, migration design, validation, results, what changed in hindsight.
  - AI research/explainer: central question, core mechanism, components and advanced variants, evidence or evaluation, limitations, practical guidance, references. Add timely context when it matters.
  - Opinion/strategy essay: claim, tension, principle, examples, implications, closing stance.
- Use information-bearing headings. Avoid generic placeholders such as `Introduction`, `Background`, `Section 1`, and `Conclusion` unless the topic makes that wording genuinely useful.
- Do not add a manual "Key Takeaways" section to the article body when using `PostBanner`; the layout already renders `tldr` or `summary` as "Key Takeaways".
- For formal references, add entries to `data/references-data.bib`, set `bibliography: references-data.bib`, and cite with `[@citationKey]`.
- A final manual `## References` section is the default for standalone explainers; use formal citations when requested or otherwise needed.
- Use optional `seoTitle` when an editorial title needs context in search. Keep `title` for the visible headline and sharing. The site appends the brand automatically.
- Link relevant phrases to published articles using `/blogs/<slug>`. The page layout provides the H1. Start MDX sections at H2 for blogs and projects.
- Topic descriptions live in `data/topics.ts`. Profiles at `/authors/<slug>` appear only for credited authors of published work.
- Keep `summary` concise for listing/search/SEO. Use `tldr` for multi-bullet takeaways in `PostBanner`.

## Project Standards

Project pages live in `data/projects/<slug>.mdx`. Use them for shipped demos, open-source repositories, research apps, and technical showcases.

Expected project frontmatter:

```mdx
---
title: 'Project Name'
date: 'YYYY-MM-DD'
tags: ['AI/ML', 'Agents']
lastmod: 'YYYY-MM-DD'
draft: false
description: 'Short project description for cards, SEO, and layout sidebar.'
image: '/static/images/projects/<slug>/main-interface.png'
video: '/static/images/projects/<slug>/demo.mp4'
cardImage: '/static/images/projects/<slug>/main-interface.png'
imageTheme: 'black'
authors: ['arthur-reimus']
layout: 'ProjectLayout'
github: 'https://github.com/Ylang-Labs/project_repo'
demo: 'https://example.com'
---
```

Supported project fields are defined in `contentlayer.config.ts`: `title`, `date`, `tags`, `lastmod`, `draft`, `description`, `image`, `video`, `cardImage`, `imageTheme`, `authors`, `layout`, `github`, and `demo`.

Project asset standards:

- Prepare local overrides in `public/static/images/projects/<slug>/`.
- Use `image` for the still hero, video poster and social image. Use optional `video` for an MP4 or WebM demo.
- Use `cardImage` for project listing cards; if absent, listings fall back to `image`.
- Prefer real product screenshots, demos, architecture images, and concise diagrams over abstract decoration.
- Use descriptive filenames like `main-interface.png`, `architecture.png`, `demo.mp4`, or `session.png`.

Project content standards:

- Start with a clear product/project summary and the user-facing value.
- Include app screenshots, architecture, quick start, environment variables, development workflow, deployment notes, and license when relevant.
- Keep repo links in `github` and live links in `demo` so the layout can render standard actions.
- Use `ProjectLayout` unless adding a new project template intentionally.

## Authors, Company, And Team Data

- Authors live in `data/authors/<author-slug>.mdx`.
- Author slugs must match `authors: [...]` values in blog and project frontmatter.
- Author avatar paths should point into `/static/images/avatars/`.
- Company metadata lives in `data/company/default.mdx`.
- Navigation changes belong in `data/headerNavLinks.ts`. The former team route is retired.

## MDX Components

Reusable MDX components are registered in `components/MDXComponents.tsx`. A component must be registered there before using it by name in MDX.

Core components available in MDX include:

- `<Image />`
- `<TOCInline />`
- `<DiagramSubtitle />`
- `<DiagramDisplay />`
- `<Callout />`
- `<MermaidDiagram />`
- tables via `TableWrapper`
- code blocks via `MdxPre`

Blog-specific components live under `components/blogs/<slug>/`. Keep new post-specific interactive diagrams in a slug-named folder and register them in `components/MDXComponents.tsx`. If a diagram is broadly reusable, place it in `components/` with a clear generic name.

## Design And Frontend Standards

- Before working on frontend, layout, styling, visual hierarchy, components, or design-sensitive content, read and follow `DESIGN.md`.
- Use `DESIGN.md` as the design contract for Ylang Labs brand expression, typography, color usage, spacing, component shape, dark mode, and editorial UI tone.
- Follow `tailwind.config.js` for the concrete Tailwind tokens that implement the design system.
- Use the brand palette through Tailwind classes: `primary`, `secondary`, and `gray`.
- Preserve light and dark mode for every new component.
- Use Helvetica/Arial via the existing Tailwind `font-sans` stack.
- Prefer editorial, content-first UI: generous reading space, clear hierarchy, strong real imagery, restrained motion.
- Avoid one-off hex values unless updating the design system itself.
- Prefer existing shared components (`Link`, `Image`, `SectionContainer`, `PageTitle`, `CardTag`, `Tags`, `Callout`) before creating new primitives.
- Keep cards, listing rows, and article content responsive. Check mobile behavior when changing layouts.
- Use `next/image` through the repo's `components/Image.tsx` wrapper unless there is a specific reason not to.
- For icons in new React UI, prefer the icon libraries already installed (`lucide-react`, `react-icons`, `@tabler/icons-react`) instead of hand-written SVGs.

## Routes And Listing Behavior

- Blog routes are under `/blogs` and `/blogs/<slug>`.
- Project routes are under `/projects` and `/projects/<slug>`.
- Draft content is filtered out of listing and detail pages.
- Blog listing pagination currently uses 10 posts per page.
- Project listing pagination currently uses 6 projects per page.
- Search on list pages is client-side and searches title, summary/description, and tags.
- Blog metadata uses `summary`, `images`, authors, and structured data.
- Project metadata uses `description` and `image`.

## Dependencies

- Use `pnpm add <package>` for runtime dependencies.
- Use `pnpm add -D <package>` for dev dependencies.
- Do not manually edit `package.json` or `pnpm-lock.yaml` to add dependencies.
- Prefer the latest stable dependency version unless the user or existing compatibility constraints require a specific version.
- Before adding a dependency, check whether an existing dependency already solves the problem.

## Testing Standards

- Prefer test-driven development for code changes: write or update focused tests that describe the intended behavior before or alongside implementation.
- Always write realistic test cases that exercise how the feature is actually used in this repo, including real content shapes, route inputs, component props, and failure modes where practical.
- Do not stop at happy-path tests. Cover edge cases, invalid or missing inputs, empty content, dark/light mode or responsive variants when relevant, and regressions implied by the bug or feature request.
- Keep tests scoped to the changed behavior. Avoid brittle snapshots or broad implementation-detail assertions unless they protect a real contract.
- When a code change has no practical automated test path, explain why and compensate with the narrowest useful validation command or manual check.

## Validation

For content-only changes:

- Confirm frontmatter matches `contentlayer.config.ts`.
- Confirm each referenced image resolves from the manifest or a local file. Run the scoped media check for changed delivery assets.
- Confirm blog drafts stay at 5 minutes or less by default, or explicitly note that the user approved a longer post.
- Before finalizing any new or materially changed blog post, use an available sub-agent to run an independent `blog-factuality-review` pass, then address or explicitly report the review findings. For beginner-facing explainers, include a teach-back of the mechanisms, transitions, and figure fit; label simulated comprehension reviews honestly. Recheck fixes against the final draft rather than reusing approval of an earlier version.
- Run `pnpm build` when feasible, especially for new MDX, citations, components, or route-visible content.

For code/layout changes:

- Run `pnpm lint`.
- Run `pnpm test:unit` when the change touches testable logic, components, forms, routing behavior, or shared utilities.
- Run `pnpm build`.
- If a local dev server is needed for visual validation, use `pnpm dev` and inspect the affected routes in a browser.

For image work:

- Verify output filenames and dimensions.
- Visually inspect generated or cropped assets.
- Confirm MDX frontmatter references the final public paths.

Always state which validation ran and any validation that could not be run.

## Planning And Documentation

- When the user asks for a plan, inspect the repo first and then create a markdown file named `PLAN_<NAME>.md`.
- Plans must include implementation details: target files, schema changes, component structure, data flow, frontmatter fields, routes, validation, and migration/backfill steps when relevant.
- Mermaid diagrams are encouraged for complex architecture or content-flow changes.
- Do not treat old plan files as authoritative without checking the current code.
- Treat `PLAN_*.md` files as working artifacts by default. Do not commit them unless the user explicitly asks to preserve the plan in the repo or the task is specifically to publish durable planning documentation.

## Git Hygiene

- Do not commit unless explicitly asked.
- Do not revert user changes.
- Check `git status --short --untracked-files=all` before editing, before staging, and before finalizing.
- When making changes and committing them to a PR, do not leave the local checkout dirty from your task. Before finalizing, confirm `git status --short` is clean or contains only unrelated pre-existing changes that were intentionally left untouched.
- When making changes and committing them, do not leave the checkout dirty with those same task-related changes after they are already committed. Clean up task-owned generated output, staged leftovers, and duplicate dirty files before finalizing, while preserving unrelated pre-existing work.
- Keep generated files, plans, local notes, temporary outputs, and private research materials out of commits unless explicitly requested.
- Before committing, inspect `git diff --cached --name-status` and reject accidental support artifacts such as `PLAN_*.md`, `posts/*-options.md`, `.DS_Store`, `.tmp`, `.bak`, `.orig`, `.rej`, `.next/`, `coverage/`, `test-results/`, and ignored generated files.
- Treat `posts/social-media-<slug>.md` as publishable only when social launch copy is explicitly requested or the task is an end-to-end publishing package. Otherwise leave it untracked locally or remove it during cleanup.
- Treat `refs/<slug>/README.md` as a publication-safe source log only when it lists visible/supporting sources for a sourced post. Do not commit private `refs` scratch files such as `deep-research.md`, transcript-derived notes, raw extracts, prompt transcripts, or image-generation prompts unless the user explicitly approves them for repo visibility.
- For blog publication or cleanup PRs, compare `data/blogs/<slug>.mdx` with `data/media-manifest.json`, local overrides under `public/static/images/blogs/<slug>/`, `refs/<slug>/`, and `posts/social-media-<slug>.md` on the target branch. Remove orphaned asset folders, stale social-copy files, and obsolete source packets only after confirming the matching MDX is absent or no longer references them.
- Keep generated churn such as `next-env.d.ts`, `app/*-tag-data.json`, and `public/search.json` out of commits unless the generated output is an intentional part of the task.
- If unrelated files are already dirty, mention that they were left untouched.
