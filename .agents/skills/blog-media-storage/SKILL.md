---
name: blog-media-storage
description: Manage Ylang Labs blog and project media in Vercel Blob. Use for preparing or publishing images and demos, restoring offline files, verifying the media manifest, and troubleshooting missing or stale media in local development or preview.
---

# Blog and project media

Read [the development guide](../../../docs/media-and-development.md). Check Git status and identify the exact post or project slug. Preserve unrelated changes, including ignored local assets.

## Read and edit

- A clean checkout loads public files with `pnpm dev`. Use `pnpm assets:pull --slug <slug>` only when a local copy is needed. Existing local files win, so inspect them before diagnosing stale content.
- Author under `public/static/images/{blogs,projects}/<slug>/`. Keep absolute site paths in MDX. Never paste a Blob URL into frontmatter. Keep private working files outside public folders.
- Validate the referenced filenames and image dimensions in local files or `data/media-manifest.json`. Restart the server after adding or removing overrides.

## Sync during authorized publication

1. Inspect the target MDX, draft state, matching local folder and `pnpm assets:check --slug <slug>`. Check all paths for unrelated or private content, including untracked files. Never turn off a draft flag merely to sync.
2. For an authorized public release, run `pnpm assets:sync --slug <slug>` for each reviewed slug with changes. This makes media publicly readable immediately, even with a protected preview. For local edits or private previews, skip upload and report pending paths.
3. Run `pnpm assets:check --strict --slug <slug>`. Inspect the manifest diff for expected paths only. If credentials are missing, follow the temporary environment procedure in the guide. Do not print tokens, overwrite environment files, or hand-edit hashes.
4. Verify the real page with local copies absent in a clean preview. Check the listing, hero, inline images and video playback as applicable. Confirm legacy paths resolve. Report missing checks or network errors.
5. When Git publication is requested, include the reviewed manifest entries with the MDX. Exclude managed binaries, masters, downloads and unrelated changes. Keep prior Blob versions for rollback. Never promote a preview without authorization.
