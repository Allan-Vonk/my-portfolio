# Allan Vonk's portfolio

Source for https://allanvonk.nl. An [Astro](https://astro.build) site (Markdown/MDX content, plain CSS) deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Develop

```sh
npm install
npm run dev        # local dev server
npm run check      # build + tests (use `npx astro check` for type checking)
npm run preview    # serve the production build
```

## How to add a post

Create `src/content/posts/<slug>.mdx` (the filename is the URL: `/posts/<slug>/`). Put its images in `src/content/posts/<slug>/` and reference them relatively (e.g. `banner: ./<slug>/banner.png`). Frontmatter is validated by the schema in `src/lib/schema.ts`:

```yaml
title: Planet generation with marching cubes   # required
summary: How an octree got me from 4 FPS…      # required, one line (card + lede)
status: active | finished                      # required
fields: [game-dev, embedded]                   # required, ≥1, must exist in fields config; first = primary
tags: [gpu, procedural]                        # optional, free text
type: personal | work | school | game-jam      # required
date: 2026-11-02                               # required; sort key (newest first within each status)
banner: ./planet-generation/banner.png         # optional; fallback = gradient in primary field colour
role: Solo developer                           # optional (sidebar)
period: 2024 – now                             # optional (sidebar)
started: 2024-10                               # optional; start month, sets the place on the home page tree (falls back to date)
short: Planet Generation                       # optional; short title on the tree
line: A planet you can dig into                # optional; one short line in the tree's preview (falls back to summary)
stack: [Unity, C#, HLSL, Compute shaders]      # optional (sidebar)
languages: { C#: 78, HLSL: 22 }                # optional; first = card's main language; drives the Languages bar
demo: { label: Play in browser, href: /play/spaciez/ }   # optional
source: https://github.com/Allan-Vonk/Planet-Generation   # optional
draft: false                                   # optional; drafts excluded from production build
```

In MDX you can use `<Gallery>`, `<Video id="…" />` and `<Callout>`; plain Markdown images and code fences also work.

Note: the existing posts have approximate `date` values marked with a `# TODO: confirm` comment. Replace them with the real dates and remove the marker. `role`, `period` and `languages` are left out until confirmed.

## How to add a field

Add `src/content/fields/<id>.md` with frontmatter `name`, `color`, `order`; the body is the intro shown on `/fields/<id>/`. A field with no published posts stays hidden until a post uses it.

On the home page, a post sits on the branch of its first field. A field used as a first field needs a branch in `LIMBS` in `src/lib/tree.ts`; the build fails with a message if one is missing or full.

## CV button

Set `cvUrl` in `src/config.ts`. The button is hidden while it is empty.

## Go-live checklist

1. Confirm content: replace the `# TODO: confirm` dates in src/content/posts/*.mdx with real dates and check the About page wording (e.g. which study year you're in).
2. Switch *Settings → Pages → Source* to *GitHub Actions*. Pages keeps serving the last published version until a new deployment lands, so the live site stays up.
3. Merge `redesign/astro` into `main`. The workflow builds and deploys.
4. Check that https://allanvonk.nl, a post page, `/play/spaciez/` and an old `/pages/*.html` redirect all work. If anything is wrong, revert the merge and re-run the workflow.
