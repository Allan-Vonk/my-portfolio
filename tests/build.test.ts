import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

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

function allCss(): string {
  let css = '';
  if (existsSync('dist/_astro')) {
    for (const f of readdirSync('dist/_astro')) if (f.endsWith('.css')) css += readFileSync(`dist/_astro/${f}`, 'utf8');
  }
  for (const m of dist('index.html').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1];
  return css;
}

describe('homepage', () => {
  it('Active section comes before Finished', () => {
    const html = dist('index.html');
    const a = html.indexOf('data-status="active"');
    const f = html.indexOf('data-status="finished"');
    expect(a).toBeGreaterThan(-1);
    if (f !== -1) expect(a).toBeLessThan(f);
  });

  it('card edge colour matches status text', () => {
    const html = dist('index.html');
    const cards = [...html.matchAll(/<a class="pc"[^>]*style="--fc:var\(--(active|finished)\)"[\s\S]*?<\/a>/g)];
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      const label = c[1] === 'active' ? '● Active' : '✓ Finished';
      expect(c[0]).toContain(label);
    }
  });

  it('chips link to field pages', () => {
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
