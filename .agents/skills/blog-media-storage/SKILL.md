---
name: blog-media-storage
description: Prepare, recover and verify Ylang Labs static blog and project images, social previews and videos for Vercel Hobby.
---

# Blog and project media

Read [the media guide](../../../docs/media-and-development.md) and check Git status. Preserve unrelated edits, backups and ignored local files.

- A clean checkout serves published media without credentials or downloads. Keep stable `/static/images/...` paths in MDX. For source edits, use the matching local folder under `public/static/images/{blogs,projects}/<slug>/`. Keep private material and masters outside the public tree. Restart development after changing sources.
- To recover a source, use `pnpm assets:pull --from <offline-backup> --slug <slug>`. This verifies the original hash and preserves existing files. Do not download the library from Blob.
- Inspect the non-draft MDX, local folder and `pnpm assets:check --slug <slug>`. Review every changed path. Never change a draft flag just to pass a check.
- Generate reviewed variants with `pnpm assets:sync --slug <slug>`. This is local only. Use `--site` for tracked portraits and the About logo. Run the scoped strict check and `pnpm assets:check --strict` on the release checkout. Review the manifest and new or superseded files in `public/media/`. Never hand-edit hashes.
- Check the production build, mobile and desktop image requests, legacy URLs, social images, video playback and seeking. Verify that the page requests neither Blob nor `/_next/image`.
- When authorized to commit, include only the matching MDX, manifest entries and reviewed delivery files. Keep authoring rasters, downloads and working materials out of Git. Retain previous Blob objects and deployments. A public PR exposes its files even with preview protection.
