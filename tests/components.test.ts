import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import PostCard from '../src/components/PostCard.astro';

const field = { id: 'game-dev', collection: 'fields', data: { name: 'Game Dev', color: '#f78166', order: 1 } };
const post = {
  id: 'no-banner',
  collection: 'posts',
  body: 'hi',
  data: {
    title: 'No Banner', summary: 'S', status: 'active', fields: [{ id: 'game-dev', collection: 'fields' }],
    tags: ['x'], type: 'personal', date: new Date('2025-01-01'), draft: false,
  },
};

describe('PostCard', () => {
  it('renders a gradient fallback with no img when banner is missing', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(PostCard as any, {
      props: { post, fieldsById: new Map([['game-dev', field]]), readMinutes: 1 },
    });
    const bn = html.match(/<div class="bn"[\s\S]*?<\/div>\s*<\/div>|<div class="bn"[\s\S]*?<\/div>/)![0];
    expect(bn).toContain('linear-gradient(135deg, #f78166');
    expect(bn).not.toContain('<img');
    expect(html).toContain('--fc:var(--active)');
    expect(html).toContain('data-fields="game-dev"');
  });
});
