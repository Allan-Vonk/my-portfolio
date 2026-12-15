import { afterEach, describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

const post = (id: string, draft: boolean) => ({
  id, body: '', data: { draft, date: new Date('2026-01-01'), fields: [{ id: 'ai' }] },
});
vi.mock('astro:content', () => ({
  getCollection: async (name: string) =>
    name === 'posts' ? [post('public', false), post('secret', true)] : [{ id: 'ai', data: { name: 'AI' } }],
}));
import { loadSite, publishedPosts } from '../src/lib/site';

afterEach(() => vi.unstubAllEnvs());

describe('drafts', () => {
  it('are left out of a production build, counts included', async () => {
    vi.stubEnv('PROD', true);
    expect((await publishedPosts()).map((p) => p.id)).toEqual(['public']);
    const site = await loadSite();
    expect(site.posts.map((p) => p.id)).toEqual(['public']);
    expect(site.counts.get('ai')).toBe(1);
  });

  it('are visible while developing', async () => {
    vi.stubEnv('PROD', false);
    expect((await publishedPosts()).map((p) => p.id)).toEqual(['public', 'secret']);
  });

  it('cannot be bypassed: only src/lib/site.ts reads the posts collection', () => {
    const files = (readdirSync('src', { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/'));
    const readers = files.filter((f) => /\.(astro|ts)$/.test(f) && /getCollection\(\s*['"]posts['"]/.test(readFileSync(`src/${f}`, 'utf8')));
    expect(readers).toEqual(['lib/site.ts']);
  });
});
