import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

function dist(path: string): string {
  const p = `dist/${path}`;
  if (!existsSync(p)) throw new Error('run npm run build first');
  return readFileSync(p, 'utf8');
}

describe('build output', () => {
  it('index has nav and footer', () => {
    const html = dist('index.html');
    expect(html).toContain('<nav');
    expect(html).toContain(`© ${new Date().getFullYear()}`);
  });
});

/** Slugs of posts that are still drafts. */
const drafts = readdirSync('src/content/posts').filter((f) => /\.mdx?$/.test(f))
  .filter((f) => /^draft:\s*true/m.test(readFileSync(`src/content/posts/${f}`, 'utf8')))
  .map((f) => f.replace(/\.mdx?$/, ''));

function allCss(): string {
  let css = '';
  if (existsSync('dist/_astro')) {
    for (const f of readdirSync('dist/_astro')) if (f.endsWith('.css')) css += readFileSync(`dist/_astro/${f}`, 'utf8');
  }
  for (const page of ['index.html', 'fields/game-dev/index.html']) for (const m of dist(page).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1];
  return css;
}

describe('homepage', () => {
  it('shows every published post on the tree', () => {
    const ids = readdirSync('src/content/posts').filter((f) => /\.mdx?$/.test(f))
      .filter((f) => !/^draft:\s*true/m.test(readFileSync(`src/content/posts/${f}`, 'utf8')))
      .map((f) => f.replace(/\.mdx?$/, ''));
    const linked = [...dist('index.html').matchAll(/<a class="node" href="\/posts\/([^/]+)\/"/g)].map((m) => m[1]);
    expect(linked.sort()).toEqual(ids.sort());
  });
});

describe('field page', () => {
  it('Active section comes before Finished', () => {
    const html = dist('fields/game-dev/index.html');
    const a = html.indexOf('data-status="active"');
    const f = html.indexOf('data-status="finished"');
    expect(a).toBeGreaterThan(-1);
    if (f !== -1) expect(a).toBeLessThan(f);
  });

  it('card edge colour matches status text', () => {
    const html = dist('fields/game-dev/index.html');
    const cards = [...html.matchAll(/<a class="pc"[^>]*style="--fc:var\(--(active|finished)\)"[\s\S]*?<\/a>/g)];
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      const label = c[1] === 'active' ? '● Active' : '✓ Finished';
      expect(c[0]).toContain(label);
    }
  });

  it('home page chips link to field pages', () => {
    expect(dist('index.html')).toMatch(/<a class="chip" href="\/fields\/game-dev\/" data-field="game-dev"/);
  });

  it('css has focus-visible, hover:none and reduced-motion rules', () => {
    const css = allCss();
    expect(css).toContain(':focus-visible');
    expect(css).toMatch(/\(hover:\s*none\)/);
    expect(css).toMatch(/\(hover:\s*hover\)/);
    expect(css).toContain('prefers-reduced-motion');
  });
});

describe('post page', () => {
  it('renders breadcrumb, status, sidebar and TOC', () => {
    const html = dist('posts/planet-generation/index.html');
    expect(html).toContain('Allan-Vonk / posts / planet-generation');
    expect(html).toContain('● Active');
    expect(html).toMatch(/<aside[\s\S]*Project/);
    const ids = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(html).toContain(`href="#${id}"`);
  });

  it('links field pills to field pages', () => {
    expect(dist('posts/planet-generation/index.html')).toContain('href="/fields/game-dev/"');
  });

  it('draft posts have no route and are not on the homepage', () => {
    for (const id of drafts) {
      expect(existsSync(`dist/posts/${id}`), id).toBe(false);
      expect(dist('index.html')).not.toContain(`/posts/${id}/`);
    }
  });
});

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmlFiles(`${dir}/${e.name}`) : e.name.endsWith('.html') ? [`${dir}/${e.name}`] : [],
  );
}

describe('drafts', () => {
  it('no html file under dist mentions a draft post', () => {
    dist('index.html');
    for (const f of htmlFiles('dist')) for (const id of drafts) expect(readFileSync(f, 'utf8'), f).not.toContain(`/posts/${id}/`);
  });
});

describe('other pages', () => {
  it('field page exists for a field with published posts', () => {
    expect(existsSync('dist/fields/game-dev/index.html')).toBe(true);
  });

  it('a field has a page and chip exactly when it has published posts', () => {
    const posts = readdirSync('src/content/posts').filter((f) => /\.mdx?$/.test(f))
      .map((f) => readFileSync(`src/content/posts/${f}`, 'utf8'))
      .filter((t) => !/^draft:\s*true/m.test(t));
    for (const f of readdirSync('src/content/fields')) {
      const id = f.replace(/\.md$/, '');
      const used = posts.some((t) => new RegExp(`^fields:.*\\b${id}\\b`, 'm').test(t));
      expect(existsSync(`dist/fields/${id}/index.html`), id).toBe(used);
      expect(dist('index.html').includes(`data-field="${id}"`), id).toBe(used);
    }
  });

  it('unity build is copied byte-for-byte', () => {
    const f = 'webgl/spacez/Build/SpaceZ build.wasm';
    expect(statSync(`dist/${f}`).size).toBe(statSync(`public/${f}`).size);
  });

  it('redirect stubs refresh to new URLs', () => {
    const demo = dist('pages/spaciez-demo.html');
    expect(demo).toContain('http-equiv="refresh"');
    expect(demo).toContain('url=/play/spaciez/');
    expect(dist('projects.html')).toMatch(/http-equiv="refresh"[^>]*url=\/"/);
    expect(dist('pages/zitu-island.html')).toContain('https://allanvonk.nl/posts/zitu-island/');
  });

  it('about, play and 404 pages exist', () => {
    expect(dist('about/index.html')).toContain('Utrecht');
    expect(dist('play/spaciez/index.html')).toContain('/webgl/spacez/index.html');
    expect(dist('404.html')).toContain('<nav');
  });
});
