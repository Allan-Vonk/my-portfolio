# Portfolio Redesign (Astro) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hand-written HTML portfolio with an Astro blog-style portfolio: status-grouped, field-filterable feed of Markdown posts, GitHub-dark × LinkedIn look.

**Architecture:** Astro static site. Posts and fields are content collections validated by Zod. Pure helpers in `src/lib/` (sorting, grouping, counts, read time) are unit-tested with Vitest; pages are thin and composed from small `.astro` components. One tiny inline script does field filtering; everything else is zero-JS. GitHub Actions deploys `dist/` to Pages.

**Tech Stack:** Astro 5, `@astrojs/mdx`, Shiki (built-in, theme `github-dark`), Vitest, TypeScript, plain CSS with custom properties.

**Spec:** `docs/superpowers/specs/2026-12-11-portfolio-redesign-design.md` (read it first; it holds the approved layout details). Visual reference mockups, if present locally: `.superpowers/brainstorm/*/content/homepage-fields.html` and `post-planet-generation.html` — copy their CSS values freely.

## Global Constraints

- Work on branch `redesign/astro`. Never push or merge to `main`.
- `site: 'https://allanvonk.nl'`, no `base` (served from domain root). `public/CNAME` contains `allanvonk.nl`; `public/.nojekyll` exists.
- Palette: `--bg #0d1117`, `--bg2 #161b22`, `--border #30363d`, `--text #c9d1d9`, `--muted #8b949e`, `--heading #e6edf3`, `--link #58a6ff`, `--active #3fb950`, `--finished #a371f7`, primary button `#238636`.
- Field colours: game-dev `#f78166`, embedded `#39c5cf`, hardware `#d29922`, backend `#58a6ff`. Free tags neutral grey.
- Status values exactly `active` | `finished`. Type values exactly `personal` | `work` | `school` | `game-jam` (labels: Personal, Work, School, Game jam).
- Status and field are always also shown as text (never colour alone).
- Pages render fully without JS. No CSS framework, no Font Awesome (inline SVG icons).
- Unity build in `public/webgl/spacez/` is copied byte-for-byte; never processed.
- Drafts (`draft: true`) never appear in production output: not in feeds, counts, related, field pages, or as routes.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Post without `banner`** → card strip and post hero show a gradient in the primary field's colour, no broken `<img>`. Test in Task 4 (`PostCard` fallback) via build-output test.
2. **Post referencing an unknown field** (`fields: [gamedev]`) → build fails naming the post and field. Test in Task 2 (schema test).
3. **Draft post** → absent from `/`, `/fields/*`, related lists, counts, and has no `/posts/<slug>/` page. Test in Task 2 (helper) and Task 7 (build output).
4. **Keyboard and touch users** → banner expands on `:focus-visible` as on hover; `@media (hover: none)` shows a fixed medium banner; `prefers-reduced-motion` disables height/transform transitions. Checked in Task 4 (CSS assertions in build-output test: the three selectors exist).
5. **Unity build filenames with spaces** (`SpaceZ build.wasm`) → `/play/spaciez/` loads the game. Test in Task 6 (build output contains `dist/webgl/spacez/Build/SpaceZ build.wasm`, same byte size as source) plus manual check in Task 8.

---

## File Structure

```
astro.config.mjs            site, mdx, shiki theme
package.json                scripts: dev, build, preview, test (vitest run), check (build && vitest run)
tsconfig.json               extends astro/tsconfigs/strict
vitest.config.ts            uses getViteConfig from astro/config
src/content.config.ts       posts + fields collections (Zod)
src/config.ts               SITE: name, role, location, bio, githubUrl, linkedinUrl, cvUrl ('' hides button)
src/lib/posts.ts            pure helpers over post entries
src/lib/languages.ts        language → colour map
src/lib/types.ts            Status, PostType, TYPE_LABELS
src/styles/global.css       tokens, base, typography, prose (README style)
src/layouts/Base.astro      <html>, head/meta, Nav, slot, footer
src/components/Nav.astro
src/components/ProfileCard.astro
src/components/FieldChips.astro        (+ inline filter script)
src/components/StatusLegend.astro
src/components/Feed.astro              grouped sections of PostCards
src/components/PostCard.astro
src/components/Pill.astro              field pill / tag pill / type pill
src/components/post/PostHero.astro
src/components/post/PostMeta.astro
src/components/post/ProjectBox.astro
src/components/post/LanguageBar.astro
src/components/post/Toc.astro
src/components/post/Related.astro
src/components/mdx/Gallery.astro
src/components/mdx/Video.astro
src/components/mdx/Callout.astro
src/pages/index.astro
src/pages/posts/[slug].astro
src/pages/fields/index.astro
src/pages/fields/[id].astro
src/pages/about.astro
src/pages/play/spaciez.astro
src/pages/404.astro
src/content/posts/<slug>.mdx  + src/content/posts/<slug>/*.png|jpg|webp
src/content/fields/<id>.md
public/CNAME, public/.nojekyll, public/profile-picture.jpg, public/webgl/spacez/**
public/projects.html, public/pages/*.html   redirect stubs
.github/workflows/deploy.yml
tests/posts.test.ts, tests/schema.test.ts, tests/build.test.ts
```

---

### Task 1: Scaffold Astro alongside the old site

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/pages/index.astro` (temporary "hello"), `public/CNAME`, `public/.nojekyll`, `public/profile-picture.jpg`, `public/webgl/spacez/**`
- Modify: none yet (old files stay until Task 7)

**Interfaces:**
- Produces: `npm run build` → `dist/`; `npm test` → vitest; `npm run check` → build then vitest.

- [ ] **Step 1:** `npm create astro@latest` is interactive; instead write `package.json` by hand with deps `astro`, `@astrojs/mdx`, devDeps `vitest`, `typescript`, `@astrojs/check`, then `npm install`.
- [ ] **Step 2:** `astro.config.mjs`: `site: 'https://allanvonk.nl'`, `integrations: [mdx()]`, `markdown.shikiConfig.theme: 'github-dark'`.
- [ ] **Step 3:** `git mv webgl public/webgl`, `git mv CNAME public/CNAME`, `git mv .nojekyll public/.nojekyll`, `git cp`-equivalent: copy `images/profile-picture.jpg` → `public/profile-picture.jpg`.
- [ ] **Step 4:** Run `npm run build`. Expected: exit 0, `dist/index.html`, `dist/CNAME`, `dist/webgl/spacez/Build/SpaceZ build.wasm` exist.
- [ ] **Step 5:** Commit `chore: scaffold Astro project`.

### Task 2: Content collections and post helpers

**Files:**
- Create: `src/content.config.ts`, `src/lib/types.ts`, `src/lib/posts.ts`, `src/lib/languages.ts`, `tests/posts.test.ts`, `tests/schema.test.ts`, one temporary fixture post `src/content/posts/test-post.md` and field `src/content/fields/game-dev.md` (replaced in Task 7)

**Interfaces:**
- Produces:
  - Collections `posts` (glob `src/content/posts/*.{md,mdx}`) and `fields` (glob `src/content/fields/*.md`).
  - Post data: `{ title: string; summary: string; status: Status; fields: Reference<'fields'>[] (min 1); tags: string[] (default []); type: PostType; date: Date; banner?: ImageMetadata; role?: string; period?: string; stack?: string[]; languages?: Record<string, number>; demo?: { label: string; href: string }; source?: string (url); draft: boolean (default false) }`.
  - Field data: `{ name: string; color: string (/^#[0-9a-f]{6}$/i); order: number }`.
  - `src/lib/types.ts`: `type Status = 'active' | 'finished'`, `type PostType = 'personal'|'work'|'school'|'game-jam'`, `TYPE_LABELS: Record<PostType,string>`, `STATUS_LABELS = { active: '● Active', finished: '✓ Finished' }`.
  - `src/lib/posts.ts` (pure, take plain arrays so tests need no Astro runtime):
    - `isPublished(p: {data:{draft:boolean}}, isProd: boolean): boolean`
    - `sortByDate<T extends {data:{date:Date}}>(posts: T[]): T[]` (newest first, stable)
    - `groupByStatus<T>(posts: T[]): { active: T[]; finished: T[] }` (each sorted)
    - `fieldCounts(posts): Map<string, number>` (by field id)
    - `postsInField(posts, fieldId: string)`
    - `related(post, posts, limit = 3)` — others sharing ≥1 field, most shared first, then newest; excludes itself
    - `readingTime(body: string): number` — `max(1, round(words / 200))`, ignores fenced code and MDX/HTML tags
    - `primaryField(post): string` — `fields[0].id`
  - `src/lib/languages.ts`: `languageColor(name: string): string` — map `C#→#178600, C++→#f34b7d, C→#555555, HLSL→#5c6bc0, Python→#3572A5, JavaScript→#f1e05a, TypeScript→#3178c6, Blazor→#512bd4, Node-RED→#8f0000, Shader→#5c6bc0`, else `#8b949e`.

- [ ] **Step 1: Write failing tests** in `tests/posts.test.ts`:
  - `groupByStatus` puts `active`/`finished` in the right buckets, each newest-first.
  - `isPublished({data:{draft:true}}, true) === false`; `(…, false) === true`; non-draft always true.
  - `fieldCounts` over posts `[a:[game-dev,embedded], b:[game-dev]]` → `game-dev:2, embedded:1`.
  - `related` excludes self, prefers 2 shared fields over 1, respects limit.
  - `readingTime('word '.repeat(400)) === 2`; text with a 1000-word code fence + 200 words → `1`.
  - `languageColor('C#') === '#178600'`, `languageColor('Cobol') === '#8b949e'`.
- [ ] **Step 2:** Run `npx vitest run tests/posts.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement `types.ts`, `posts.ts`, `languages.ts`.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Schema tests** in `tests/schema.test.ts`: export the Zod post schema factory from `content.config.ts` as `postSchema` (fields as `z.array(z.string()).min(1)` wrapped by `reference('fields')` in the collection; test the plain shape) and assert: `status: 'finshed'` fails; `fields: []` fails; missing `summary` fails; valid fixture passes with `draft` defaulting to `false` and `tags` to `[]`.
- [ ] **Step 6: Unknown-field check:** add fixture-free test via build: temporarily set `fields: [gamedev]` in `test-post.md`, run `npm run build`, expect non-zero exit and output containing `gamedev`; revert. (Manual step; record result in commit message.)
- [ ] **Step 7:** `npm run check` passes. Commit `feat: content collections and post helpers`.

### Task 3: Base layout, tokens, nav

**Files:**
- Create: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/config.ts`

**Interfaces:**
- Produces: `<Base title: string, description?: string, image?: string>` with default slot; `SITE` from `src/config.ts`: `{ name: 'Allan Vonk', role: 'Game & software developer', location: 'Utrecht', bio: string, githubUrl: 'https://github.com/Allan-Vonk', linkedinUrl: 'https://www.linkedin.com/in/allan-vonk-07042022b/', cvUrl: '' }`.

- [ ] **Step 1:** `global.css`: tokens from Global Constraints, field colours as `--field-game-dev` etc. are NOT hardcoded (fields come from content; components set `--c` inline). Base body font stack and size 15px/1.55; `.mono`; `.prose` GitHub README styles (h2 bottom border, code, pre, blockquote, img radius+border, tables).
- [ ] **Step 2:** `Nav.astro`: sticky, translucent `#010409cc` + blur, avatar `/profile-picture.jpg` + name → `/`, links Posts `/`, Fields `/fields/`, About `/about/`; right: GitHub, LinkedIn (inline SVG icons, `aria-label`s).
- [ ] **Step 3:** `Base.astro`: `<title>{title} · Allan Vonk</title>` (home: just "Allan Vonk"), meta description, OG tags, canonical from `Astro.site`, footer `© {currentYear} Allan Vonk`.
- [ ] **Step 4:** Use Base in temp index; `npm run build` passes; `dist/index.html` contains `<nav` and `© 2026` (build-year). Commit `feat: base layout and nav`.

### Task 4: Homepage — profile card, field chips, grouped feed, post cards

**Files:**
- Create: `src/components/{ProfileCard,FieldChips,StatusLegend,Feed,PostCard,Pill}.astro`, `tests/build.test.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: Task 2 helpers, `SITE`.
- Produces:
  - `<PostCard post: CollectionEntry<'posts'>, fieldsById: Map<string, CollectionEntry<'fields'>>, readMinutes: number />` — root `<a class="pc" href="/posts/{id}/" data-fields="game-dev embedded" style="--fc:var(--active|--finished)">`.
  - `<Feed posts, fieldsById, readTimes: Map<string,number> />` — two `<section class="group" data-status>` with heading (`● Active` green / `✓ Finished` purple) and `<span class="n">` count; omits a section with zero posts.
  - `<FieldChips fields: {entry, count}[] />` — `<a class="chip" href="/fields/{id}/" data-field="{id}" style="--c:{color}">Name <span>{count}</span></a>`; fields with count 0 omitted; ordered by `order`.
  - `<Pill kind: 'field'|'tag'|'type', label, color? />`.
  - Read times computed in the page from `post.body` via `readingTime`.

- [ ] **Step 1: Build-output test** `tests/build.test.ts` (reads `dist/` after `npm run build`; uses `node:fs` + regex, no extra deps):
  - `dist/index.html` has an Active section before the Finished section.
  - Each `.pc` link has `--fc:var(--active)` iff its status text is `● Active`.
  - A post fixture without `banner` renders a `.bn` element with a `linear-gradient` style and no `<img` inside it.
  - CSS output (concatenate `dist/_astro/*.css`) contains `:focus-visible`, `(hover: none)` and `prefers-reduced-motion`.
- [ ] **Step 2:** Run `npm run check`. Expected: FAIL.
- [ ] **Step 3:** Implement components per spec "Homepage layout" and "Post cards": 300px left column (`ProfileCard`, `FieldChips`, `StatusLegend`), feed right; card banner strip 56px, desaturated (`saturate(.55) brightness(.7)`), grows to 220px full-colour on `:hover`/`:focus-visible`, lift `translateY(-2px)`, border + glow in `--fc`; 4px left border `--fc`. Banner via `<Image>` from `astro:assets` (`widths` ~[600,1200]) or fallback gradient `linear-gradient(135deg, {fieldColor}55, #0d1117)`. CV button only if `SITE.cvUrl`. Mobile (<900px): single column.
- [ ] **Step 4:** Filter script inline in `FieldChips` (`<script is:inline>` ≤40 lines): chip click `preventDefault`, toggle `.on`, hide `.pc` whose `data-fields` lacks the id, update each section's `.n`, hide empty section; second click clears.
- [ ] **Step 5:** `npm run check` passes. Commit `feat: homepage feed and post cards`.

### Task 5: Post page and MDX components

**Files:**
- Create: `src/pages/posts/[slug].astro`, `src/components/post/*.astro`, `src/components/mdx/{Gallery,Video,Callout}.astro`
- Modify: `tests/build.test.ts`

**Interfaces:**
- Consumes: Task 2 helpers, Task 4 `Pill`.
- Produces: `getStaticPaths` over published posts only. MDX components passed via `<Content components={{ Gallery, Video, Callout }} />` and also importable in MDX.
  - `<Gallery images: { src: ImageMetadata; alt: string; caption?: string }[] />` — 3-col grid (2 on mobile), each links to full image.
  - `<Video id: string; title: string />` — YouTube thumbnail `https://i.ytimg.com/vi/{id}/hqdefault.jpg` button; click swaps in `youtube-nocookie.com/embed/{id}?autoplay=1` iframe (inline script). Without JS it's a link to the video.
  - `<Callout type?: 'note'|'tip'|'warning'>`.
  - `<LanguageBar languages: Record<string,number> />`, `<Toc headings: MarkdownHeading[] />` (depth 2 only; scroll-spy highlights current via IntersectionObserver, optional), `<Related posts />` mini cards with status edge.

- [ ] **Step 1: Extend build test:** for the fixture post, `dist/posts/test-post/index.html` contains breadcrumb `Allan-Vonk / posts / test-post`, the status text, a `<aside` with `Project`, and an `<h2 id=` heading listed in the TOC; a draft fixture `draft-post.md` (`draft: true`) has no `dist/posts/draft-post/` and is absent from `dist/index.html`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Implement per spec "Post page": hero 340px (220px mobile) with fade to `--bg`; content overlaps hero by -120px; grid `minmax(0,1fr) 300px`; buttons: demo green `#238636`, source grey; sidebar sticky `top: 72px`; ProjectBox rows only for present fields; LanguageBar only if `languages`.
- [ ] **Step 4:** `npm run check` passes. Commit `feat: post page and MDX components`.

### Task 6: Field pages, about, play, 404, redirects

**Files:**
- Create: `src/pages/fields/index.astro`, `src/pages/fields/[id].astro`, `src/pages/about.astro`, `src/pages/play/spaciez.astro`, `src/pages/404.astro`, `public/projects.html`, `public/pages/{planet-generation,spaciez,spaciez-demo,autonomous-greenhouse,zitu-island}.html`
- Modify: `tests/build.test.ts`

**Interfaces:**
- Consumes: `Feed`, helpers.
- Produces: `/fields/{id}/` only for fields with ≥1 published post; field page = field name in its colour + rendered intro + `<Feed>` of that field's posts.

- [ ] **Step 1: Extend build test:** `dist/fields/game-dev/index.html` exists; a field with zero published posts has no page and no chip on `/`; `dist/webgl/spacez/Build/SpaceZ build.wasm` size equals `public/webgl/spacez/Build/SpaceZ build.wasm` size; `dist/pages/spaciez-demo.html` contains `http-equiv="refresh"` to `/play/spaciez/`; `dist/projects.html` refreshes to `/`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Implement. About = current index.html "About Me" text, restyled in `.prose`. Play page: title, controls line from `pages/spaciez-demo.html`, full-width iframe `src="/webgl/spacez/index.html"` height `calc(100vh - 160px)`, link back to the post. Redirect stubs: `<meta http-equiv="refresh" content="0; url=/posts/<slug>/">` + `<link rel="canonical">` + visible link. 404 styled with Base.
- [ ] **Step 4:** `npm run check` passes. Commit `feat: field, about, play, 404 pages and redirects`.

### Task 7: Migrate content and remove the old site

**Files:**
- Create: `src/content/fields/{game-dev,embedded,hardware,backend}.md`, `src/content/posts/{planet-generation,spaciez,autonomous-greenhouse,zitu-island,sensiks-media-platform}.mdx` + image folders
- Delete: `index.html`, `projects.html`, `pages/`, `styles/`, `scripts/`, `images/` (after moving), `createpages.ps1`, `roadmap.md`, `Roadmap+TechStack.md`, fixtures `test-post.md`, `draft-post.md`
- Modify: `tests/build.test.ts` (point fixture assertions at real posts: `sensiks-media-platform` is the draft, `planet-generation` the active one)

- [ ] **Step 1:** Fields: `order` 1–4 in table order; colours from Global Constraints; intro bodies adapted from the old skills list (`index.html` `data-description` texts), grouped: game-dev ← Unity, VR, Game Design, C#; embedded ← C++/FreeRTOS, Python; hardware ← Hardware; backend ← MySQL, PostgreSQL, AWS, Azure, File Encryption.
- [ ] **Step 2:** Posts — content from the old pages, frontmatter per spec "Migration", dates marked `# TODO: confirm`:
  - `planet-generation`: active, personal, [game-dev], tags [gpu, procedural], date 2024-06-01, banner `Marching_cubes_with_shader.png`, Gallery of basic/smoothed/caves, `<Video id="NJJHR6jebPo">`, source `https://github.com/Allan-Vonk/Planet-Generation`.
  - `spaciez`: finished, game-jam, [game-dev], tags [jam, ai], date 2023-10-01, banner `yLSNlB.png`, Gallery `lfHZze.png`, `4zgzhj.png`, demo `{label:'Play in browser', href:'/play/spaciez/'}`, source `https://github.com/Allan-Vonk/Space-Zombies`.
  - `autonomous-greenhouse`: finished, school, [hardware, embedded], tags [iot, mqtt], date 2024-04-01, banner `Poster2.webp`.
  - `zitu-island`: finished, school, [game-dev], tags [shaders, puzzle], date 2022-06-01, banner `Zitu.jpg`, image `ZituShader.png`, video `ZituVideo.mp4` via `<video controls>` from `public/media/ZituVideo.mp4`.
  - `sensiks-media-platform`: finished, work, [backend], tags [cloud, security], date 2023-01-01, `draft: true`, body = the Sensiks skill descriptions as notes.
- [ ] **Step 3:** Delete old files; `grep -r "images/" src` finds nothing pointing at the removed folder.
- [ ] **Step 4:** `npm run check` passes. Commit `feat: migrate projects to posts, remove old site`.

### Task 8: Deploy workflow, README, final verification

**Files:**
- Create: `.github/workflows/deploy.yml`
- Modify: `README.md`

- [ ] **Step 1:** Workflow: on `push` to `main` + `workflow_dispatch`; jobs build (`withastro/action@v3`, node 24) and deploy (`actions/deploy-pages@v4`, `permissions: pages: write, id-token: write`, environment `github-pages`).
- [ ] **Step 2:** README: what the site is, `npm install`, `npm run dev`, **How to add a post** (copy frontmatter block from spec, put images in `src/content/posts/<slug>/`), how to add a field, how to set `cvUrl`, and the **Go-live checklist** verbatim from the spec.
- [ ] **Step 3:** `npm run check` passes; `npx astro check` reports 0 errors.
- [ ] **Step 4:** Manual: `npm run preview`, open in the browser pane: homepage grouping, hover/focus banners, chip filtering, planet post (gallery, video click, TOC), `/fields/game-dev/`, `/about/`, `/play/spaciez/` game loads, `/pages/spaciez.html` redirects, 375px width layout. Screenshot homepage and a post for Allan.
- [ ] **Step 5:** Commit `chore: deploy workflow and README`. Do not push.
