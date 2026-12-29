# Static media on Vercel Hobby

## Run a clean checkout

Use Node.js 22 and the pinned pnpm version. Run `pnpm install --frozen-lockfile` and `pnpm dev`. A clean checkout contains every published image and video. Media needs no account, network storage, credentials or download step.

MDX keeps stable URLs such as `/static/images/projects/textura/app-1.png`. [The server resolver](../data/media.js) uses [the manifest](../data/media-manifest.json) to supply responsive WebPs, JPEG social previews and on-demand videos directly from `/media/<sha256>.<extension>`. The digest in each URL belongs to the delivered bytes. The top-level digest, size and dimensions in each manifest entry describe the original. Videos retain their original bytes. Images have separate `variants` and, for share images, a `social` entry.

The [image wrapper](../components/Image.tsx) uses the actual widths in `srcset`, preserves the source aspect ratio and lazy-loads below-the-fold images. Pass the displayed width through `sizes`. Server components call `imageSource(path)` before passing an image to a client component. This keeps the full manifest out of browser bundles. Leave [Next image optimization](https://nextjs.org/docs/app/api-reference/components/image#unoptimized) disabled. The site has already encoded the files.

[Next configuration](../next.config.js) gives hashed files a one-year immutable browser cache. The old paths have temporary redirects so they can follow future replacements. The six old `demo.gif` paths still serve posters. Gemma's old `source-artwork.png` resolves to the deployment ladder. Keep these aliases even when updating a post. [Vercel caches static files on its CDN](https://vercel.com/docs/caching/cdn-cache).

## Prepare one post or project

1. Keep master artwork and private material outside `public/`. Prepare final sources in `public/static/images/blogs/<slug>/` or `public/static/images/projects/<slug>/`. Raster sources and demos here are ignored by Git. Keep SVGs in Git and supply accurate dimensions. The author portraits and About logo have tracked originals in `assets/static/images/`. Their MDX paths stay unchanged.
2. Use literal absolute site paths in frontmatter and MDX. The inventory reads `images`, `image`, `cardImage`, `video`, Markdown image/link destinations, and static `src`, `poster` and `href` attributes. It skips drafts, examples and comments. Use names made of letters, digits, underscores and hyphens. Nested folders work. Export working files such as `source-*`, `*-no-watermark.*` and `postImage.*` under delivery names before referencing them.
3. Run `pnpm assets:check --slug my-article` and review the listed changes. In development, new and modified local sources take precedence after restart. Restored originals with the same hash still use the committed variants. Anything in `public/` can be served locally. Never place a private draft on a public branch.
4. After review, generate the delivery files locally. The commands below do not upload or deploy anything.

```sh
pnpm assets:sync --slug my-article
pnpm assets:check --strict --slug my-article
pnpm assets:check --strict
git diff -- data/media-manifest.json
git status --short --untracked-files=all -- public/media/
```

Use `--site` instead of `--slug my-article` when updating the author portraits or About logo. Sync processes only the selected scope. Run it on the owning slug when reusing an image from another post.

[The encoder](../scripts/encode-media.mjs) accepts PNG, JPEG, WebP and AVIF stills. Cards use widths up to 240 and 600 pixels. Headers use 640 pixels and their original width. Figures and screenshots retain a full-resolution version, using lossless WebP when smaller. JPEG previews use up to 1200 pixels. For a project demo, supply a short H.264 MP4 with fast start or a compatible WebM, a still `image` and the existing `demo` link. Videos load on play. Check playback and seeking before release.

Commit only the reviewed MDX, matching manifest changes and corresponding `public/media/` files, plus any intentionally changed site sources or SVGs. Review old files reported by the strict check. Remove a superseded local delivery file from the new revision only after confirming no manifest entry needs it. A failed sync can leave a new unreferenced file. Sync never deletes old files for you. Back up originals separately, including new MP4s.

## Verify a release

Use a clean checkout without ignored authoring files. CI and the production build verify the manifest, byte counts, hashes, image formats and dimensions, video container signatures and unexpected files. A full strict check enforces a 50 MB budget on the generated images, including social previews. Check the rest of the static output when adding other site assets.

```sh
pnpm lint
pnpm test:unit
pnpm assets:check --strict
pnpm build
node scripts/check-seo.mjs
pnpm typecheck
pnpm serve -H 127.0.0.1 -p 3331
```

Inspect cards, banners, figures and the gallery on mobile and desktop. Follow old media links, switch themes, refresh, and inspect the browser network and console. Expect same-origin media, no Blob or `/_next/image` requests, and HTTP 206 for valid video ranges. Social tags use the canonical production origin. Test the matching paths against the preview before release.

With a fresh browser cache, open `/authors/arthur-reimus` and `/tags/aiml`. The author page should fetch its portrait and the text-only topic list should fetch no article images. Follow a link, check that the banner loads, then navigate back. The [shared link component](../components/Link.tsx) disables [automatic article prefetch](https://nextjs.org/docs/app/api-reference/components/link#prefetch) because it also preloads banners for pages the reader may never open.

For the initial migration, 169 original images occupied 281.15 MB. The article and project WebPs use 26.73 MB across all widths, plus 4.93 MB of social JPEGs. Six demos retain 12.12 MB. Static delivery uses the [Hobby transfer allowance](https://vercel.com/docs/plans/hobby). The [CLI upload limit](https://vercel.com/docs/limits) applies to source uploads. [Deployment storage](https://vercel.com/docs/deployment-storage) includes retained build output and function bundles. Use local builds for iterations and check actual account usage before large releases.

## Recovery and rollback

To restore original authoring files from an offline backup containing `static/images/`, run the following. Omit the slug to restore all managed sources. The command checks the original SHA-256 and size, preserves existing files and fails on a missing or corrupt backup. It never contacts Blob.

```sh
pnpm assets:pull --from .cache/ylang-originals --slug textura
```

For the initial migration, Git revision `9367fec6a58cdbf5e814362c0782a85e19ac6a4f` holds 165 originals under `public/static/images/`. The deployment ladder used the filename `source-artwork.png`. Revision `b2c5b355bfd4d01c26d057eb08917c91121f6c21` holds the four Unhobble images. The six original demos are the hashed MP4s in `public/media/`. Compare recovered bytes with the manifest before use. WebPs and social JPEGs cannot restore the original PNGs.

For an individual replacement, restore the previous manifest, corresponding files and MDX together from the last good Git revision. Run strict checks and review the preview. For a full rollback after an authorized release, revert the migration through a PR or use the previous known-good Vercel deployment. The pre-migration revision requires working Blob and image optimization quotas. While those remain exhausted, prefer fixing the affected static files. Retain old Blob objects and deployments.
