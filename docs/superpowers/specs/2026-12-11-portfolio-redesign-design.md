# Portfolio redesign: blog-style portfolio on Astro

Date: 2026-12-11 · Branch: `redesign/astro` · Live site: https://allanvonk.nl (GitHub Pages, repo `Allan-Vonk/my-portfolio`)

## Intent

Allan wants the site to show the full range of his skills, not just Unity projects: game development, embedded/C++, hardware, backend and cloud work (including work projects such as the Sensiks internship), and teaching. He'll be adding a lot of content over time, so the site becomes **blog-like**: each post writes up his experience on one project or job, with images, video, code and demos attached.

The look is "GitHub dark mode meets LinkedIn": LinkedIn's profile card and feed structure, with GitHub's dark palette, label pills, monospace repo names and README-style post typography.

Today the site is hand-written HTML/CSS/JS. Every project page is a copied file with duplicated header and footer, broken placeholders (a Font Awesome kit URL, "Feature 1"), and a stale © 2024. Adding a post means hand-editing HTML, which is what this redesign has to fix.

## Goals

- Adding a post = adding **one Markdown file** (plus its images) in one folder. No HTML editing, no touching lists or counts elsewhere.
- Homepage feed grouped by **status** (Active, then Finished), filterable by **field**.
- A field page per field, gathering every post in that field under a short intro about Allan's experience in it.
- Post pages that read well for long technical write-ups: images, galleries, video, code, playable demos.
- Fast, static, and accessible; works on phones.
- Stays free on GitHub Pages at allanvonk.nl.

## Non-goals

- No CMS, admin UI, comments, newsletter, analytics or search (for now).
- No light theme.
- No rewriting the actual post content beyond migrating what exists; Allan writes new posts himself.

## Anti-goals (would make this a failure even if it works)

- Adding a post requiring edits in more than the post file and its images.
- A heavy JS site: pages must render fully without JavaScript; JS only enhances (filtering).
- Colour as the only carrier of meaning (status and field must also be readable as text).
- Breaking the live site before Allan decides to switch.

## Constraints

- **Hosting:** GitHub Pages with custom domain `allanvonk.nl` (`CNAME` file must end up in the built output).
- **Deploy:** GitHub Pages only publishes from `main`. Work happens on `redesign/astro` and is previewed locally (`npm run dev` / `npm run preview`). Going live = merge to `main` **and** Allan switching *Settings → Pages → Source* to *GitHub Actions* (only he can do this).
- **Tooling available:** Node 24 / npm 12 on Windows. No Ruby.
- **Existing assets to keep:** `images/` (~10 MB), the Unity WebGL build in `webgl/spacez/` (~35 MB; largest file ~20 MB, within GitHub's 100 MB limit). The WebGL build is served as-is, never processed.

## Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **Astro** (content collections, Markdown/MDX) | Post frontmatter is schema-checked at build (a typo like `status: finshed` fails the build); ships ~zero JS; components inside posts via MDX. Needs a GitHub Actions deploy. | **Chosen** by Allan. |
| Eleventy | Lighter, fewer moving parts, but no schema validation and clumsier components in posts. Same Actions deploy. | Rejected. |
| Jekyll | Native Pages build (no settings change), but needs Ruby (not installed, awkward on Windows) and is limited. | Rejected. |

## Decided by Allan

**Structure:** many posts, each tagged with one or more fields (not one big essay per field). A field page collects all posts with that field.

**Homepage layout** (approved mockup: `.superpowers/brainstorm/*/content/homepage-fields.html`, not committed — key details reproduced here):

- Sticky top nav: avatar + name (home), Posts, Fields, About; GitHub and LinkedIn on the right.
- Left column (~300 px): LinkedIn-style **profile card** (gradient banner, round photo overlapping it, name, "Game & software developer · Utrecht", 2–3 line bio, buttons GitHub / LinkedIn / CV). Below it a **Fields** box with one chip per field showing its post count, then a small **Status** legend.
- Right column: the **feed**, single column, in two sections: **● Active** (green heading + count) first, then **✓ Finished** (purple heading + count).

**Post cards** — GitHub repo card + banner:

- Monospace repo-style name (the post slug, e.g. `planet-generation`) in link blue, a grey pill for type (Personal / Work / School / Game jam), one-line summary, tag pills, and a meta row: status text, main language(s) with GitHub-style coloured dot, a "▶ demo" / "▶ play in browser" marker when there is one, date, read time.
- **Banner opens on hover:** a thin (~56 px), desaturated/dimmed strip of the post's banner image; on hover/focus it grows (~220 px) to full colour, and the card lifts slightly.
- **Left edge = status colour:** 4 px left border, **purple = finished, green = active**; on hover the card border and a soft glow take the same colour.
- Only two statuses: `active` and `finished`. (A third "paused" was offered and dropped.)

**Field colours** (Allan asked for colour-coded fields; chosen to stay clear of the status purple/green):

| Field | Colour |
|---|---|
| Game Dev | coral `#f78166` |
| Embedded | cyan `#39c5cf` |
| Hardware | amber `#d29922` |
| Backend | blue `#58a6ff` |

Used on sidebar chips and on field pills in cards and posts (tinted background, coloured text and border). Free-form tags (gpu, procedural, cloud…) stay neutral grey.

**Post page** (approved mockup: `post-planet-generation.html`):

- Full-width hero of the banner image, fading into the page background.
- Content column overlaps the hero: GitHub-style breadcrumb (`Allan-Vonk / posts / planet-generation`), large title, lede (the summary), meta row (status badge, type, date, read time, field + tag pills), buttons: green **▶ Watch demo / Play** (when present) and grey **View source** (when present).
- Body in GitHub README style: h2 with bottom rule, inline code, fenced code blocks with syntax highlighting, image galleries with captions, video embeds, blockquotes.
- Right sidebar (sticky): **Project** box (Status, Type, Role, Period, Stack), **Languages** bar (GitHub-style proportional bar + legend), **On this page** (table of contents from h2s, current section highlighted), **Related** (other posts sharing a field, as mini cards with status edge).
- Under ~900 px wide the sidebar drops below the content.

## Palette (from GitHub dark)

`--bg #0d1117`, `--bg2 #161b22`, `--border #30363d`, `--text #c9d1d9`, `--muted #8b949e`, `--heading #e6edf3`, `--link #58a6ff`, `--active #3fb950`, `--finished #a371f7`, primary button `#238636`. System font stack; monospace `ui-monospace, SFMono-Regular, Consolas`.

## Content model (my calls, from what Allan decided)

Posts live in `src/content/posts/<slug>.md(x)`; the filename is the slug and the URL is `/posts/<slug>/`. Images for a post sit next to it (`src/content/posts/<slug>/…`) so Astro optimises them.

Frontmatter, validated by a Zod schema:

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
stack: [Unity, C#, HLSL, Compute shaders]      # optional (sidebar)
languages: { C#: 78, HLSL: 22 }                # optional; first = card's main language; drives the Languages bar
demo: { label: Play in browser, href: /play/spaciez/ }   # optional
source: https://github.com/Allan-Vonk/Planet-Generation   # optional
draft: false                                   # optional; drafts excluded from production build
```

Read time is computed from the body (≈200 words/min). Field post counts are computed.

**Fields** are defined once in `src/content/fields/<id>.md`: frontmatter `name`, `color`, `order`; the body is Allan's intro about his experience in that field (shown on `/fields/<id>/`). Adding a field = adding one file. The current homepage's skills text (C++, C#, Unity, VR, AWS, …) is the seed content for these intros.

**Language colours** come from a small map in code (C# `#178600`, C++ `#f34b7d`, HLSL `#5c6bc0`, Python `#3572A5`, Blazor/.NET `#512bd4`, …), grey for unknown.

## Pages

- `/` — homepage as above.
- `/posts/<slug>/` — post page.
- `/fields/` — all fields with intro excerpt and count; `/fields/<id>/` — intro + that field's posts using the same grouped feed.
- `/about/` — the current "About me" content (background, approach, philosophy, beyond coding, education), restyled; education updated by Allan.
- `/play/spaciez/` — full-width page embedding the Unity build (replaces `pages/spaciez-demo.html`), with the control instructions.
- `404`.

"Posts" in the nav goes to `/` (the feed is the post list).

## Components in posts (MDX)

- `<Gallery>` — grid of images with captions; click opens the image full size.
- `<Video id="…" />` — YouTube embed that loads a thumbnail first and the iframe only on click.
- `<Callout>` — GitHub-style note/tip box (optional nicety).
- Plain Markdown images and code fences must work without components.

## Behaviour

- **Filtering:** clicking a field chip on the homepage filters the feed in place (small inline script); clicking it again clears. Section counts update; an empty section hides. Without JS all posts show and chips link to `/fields/<id>/`.
- **Hover/focus parity:** the banner expansion also happens on keyboard focus. On touch devices (no hover), banners show at a medium fixed height.
- **Reduced motion:** honour `prefers-reduced-motion` (no height animation or lift).

## Migration

Turn the existing projects into posts with their current text and images:

- `planet-generation` (active, game-dev; youtube video `NJJHR6jebPo`; 4 images)
- `spaciez` (finished, game-jam, game-dev; 3 images; demo → `/play/spaciez/`; source `Allan-Vonk/Space-Zombies`) — merges `spaciez.html` and `spaciez-demo.html`
- `autonomous-greenhouse` (finished, school, hardware + embedded; poster image)
- `zitu-island` (finished, school, game-dev; image + `ZituVideo.mp4` + `ZituShader.png`)
- `sensiks-media-platform` (finished, work, backend) — stub draft from the skills text; Allan fills it in.

Old files (`index.html`, `projects.html`, `pages/`, `styles/`, `scripts/`, `createpages.ps1`, `roadmap.md`, `Roadmap+TechStack.md`) are removed once migrated. `webgl/spacez/` moves to `public/webgl/spacez/` unchanged; `CNAME` and `.nojekyll` move to `public/`. Old URLs (`/projects.html`, `/pages/*.html`) get small redirect stubs (meta refresh + canonical) so existing links keep working.

## Deploy

GitHub Actions workflow using the official Astro action, deploying to Pages on push to `main` and on manual trigger (`workflow_dispatch`). It's harmless on the test branch. README updated with "how to add a post".

Old files are deleted on the branch (the branch isn't live, so nothing breaks). The plan ends with a **go-live checklist** for Allan, in this order *(my call)*:

1. Switch *Settings → Pages → Source* to *GitHub Actions*. Pages keeps serving the last published version until a new deployment lands, so the live site stays up.
2. Merge `redesign/astro` into `main`. The workflow builds and deploys.
3. Check that https://allanvonk.nl, a post page, `/play/spaciez/` and an old `/pages/*.html` redirect all work. If anything is wrong, revert the merge and re-run the workflow.

## Open content (Allan fills in later; placeholders until then)

- **Dates, role, period, languages** for the migrated posts: dates are best-known approximations, marked with a `# TODO: confirm` comment in frontmatter; `languages`, `role` and `period` are left out until confirmed.
- **CV button:** driven by an optional `cvUrl` in site config; the button is hidden while it is empty.
- **Fields at launch:** Game Dev, Embedded, Hardware, Backend. Adding Teaching or Cloud later is one file each.
- **Sensiks post:** stays a `draft` until Allan writes it, so Backend is hidden at launch (see below).

## Empty fields *(my call)*

A field with no published posts is hidden from the sidebar chips and the `/fields/` index, and gets no page. It appears automatically once a post uses it.

## Left to the builder

Astro version, folder names beyond those above, CSS approach (plain CSS with custom properties is fine; no CSS framework needed), syntax-highlighting theme (a GitHub dark theme), exact animation timings, icon approach (inline SVG preferred over Font Awesome), lint/format setup, and test approach (at minimum: build succeeds and schema rejects bad frontmatter).
