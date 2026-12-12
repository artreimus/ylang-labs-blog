# Developing with Vercel Blob

## Run the site

Use Node.js 22 and the pinned pnpm version. From the repository root, run the following and open [localhost:3000](http://localhost:3000).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

No Vercel login or environment file is needed to view published media. The server resolves paths through [the manifest](../data/media-manifest.json). Images go through Next Image and video streams from the public `ylang-blog-public` store. Old site paths redirect to the matching Blob URL. The six retired demo GIF URLs resolve to their still posters so existing image embeds keep working. Keep `UNOPTIMIZED` unset or false for responsive images.

For a local production check, run `pnpm build` then `pnpm serve`. Run `pnpm typecheck` after the build generates Contentlayer types. Optional integrations are listed in `.env.example`. The contact form falls back to email without a Web3Forms key.

## Work locally or offline

The same paths work across local development, preview and production. To try a replacement, put it under `public/static/images/blogs/<slug>/` or `public/static/images/projects/<slug>/`. Local files take precedence on startup. Restart the dev server after adding or removing overrides or changing the manifest.

To edit a published file or prepare for offline work, download the media in advance. The second command pulls the entire manifest and uses more bandwidth.

```sh
pnpm assets:pull --slug goal
pnpm assets:pull
```

Pull skips existing files, checks size and SHA-256 before writing, and never needs a token. To return to the cloud version, move local copies outside `public/` and restart. After switching branches or pulling Git changes, check for stale overrides with `pnpm assets:check`. Save edits before moving any file. During the initial migration, wait until the Git deletions land before pulling into that checkout, since restoring a tracked file cancels its deletion.

## Publish one article or project

1. Keep the existing absolute site paths in MDX. For example, use `/static/images/projects/textura/demo.mp4`. Reference a blog's `images` and `cardImage`, or a project's still `image`, optional `video` and optional `cardImage`. The inventory parses Markdown images, links and static `src` and `href` strings in MDX. It skips comments and code examples. Use literal paths because sync never runs JavaScript expressions.
2. Save final files under the matching local folder. Use letters, digits, underscores and hyphens in names. Nested folders work. Supported formats are PNG, JPEG, WebP, AVIF, MP4 and WebM. Use an H.264 MP4 with fast start for a demo. Keep SVGs, site branding and avatars in Git.
3. Review the rendered page and the paths from `pnpm assets:check --slug <slug>`. Only sync when the files are approved for public access. The command skips drafts. If published MDX references a working file such as `source-*`, `*-no-watermark.*` or `postImage.*`, validation stops. Export a delivery copy with a descriptive filename and update the MDX path before syncing. Untracked MDX with `draft: false` is eligible. Files placed in `public/` are locally accessible regardless of draft status.
4. Run the following with the actual slug. The publishing skill handles this step when publishing is authorized.

```sh
pnpm assets:sync --slug my-article
pnpm assets:check --strict --slug my-article
git diff -- data/media-manifest.json
```

Sync needs the linked project's development Blob credentials in ignored `.env.local`. If they are missing, sign in to the Vercel CLI and link to `ylang-labs-blog`. To avoid replacing an existing environment file, use this temporary alternative from the linked repository.

```sh
(
  set -e
  umask 077
  envfile=$(mktemp)
  trap 'unlink "$envfile"' EXIT
  pnpm dlx vercel@latest env pull "$envfile" --environment=development --yes
  node --env-file="$envfile" scripts/assets.mjs --sync --slug my-article
)
```

5. Include MDX and reviewed manifest changes together in Git. New raster images and videos in the authoring folders are ignored. Back up originals outside the repository. Run `pnpm lint`, `pnpm test:unit`, `pnpm build` and `pnpm typecheck`. A clean release must pass `pnpm assets:check --strict`. CI and hosted builds reject missing or unsynced media. Development, CI and deployments never upload files. The previous `YLANG_BLOB_SYNC` flag is unused.

## Recovery

Each object has an immutable key of the form `ylang/<sha256>/<filename>`. Sync checks for existing objects, uploads only missing versions, then atomically updates the manifest with hashes, sizes and image dimensions. Sync stops before uploading if the existing `ylang/` objects are missing or belong to a different store. Check the linked project and development credentials before retrying. Revert the manifest and matching MDX to roll back. Keep old objects for deployed revisions and external links. Monitor storage and transfer in the Vercel dashboard.

The initial migration preserved local originals, obsolete GIFs and working artwork in `.cache/ylang-originals/static/images/` on the migration machine. That folder is ignored and local only. Git history still contains previously committed files. Public Blob stores delivery files only. Keep private material outside public folders and back up new masters separately.

See the [Vercel Blob SDK](https://vercel.com/docs/vercel-blob/using-blob-sdk), [Vercel CLI environment commands](https://vercel.com/docs/cli/env) and [Next.js image configuration](https://nextjs.org/docs/app/api-reference/components/image).
