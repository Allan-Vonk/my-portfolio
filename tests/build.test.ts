import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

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
