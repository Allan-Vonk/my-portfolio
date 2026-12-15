import { describe, it, expect } from 'vitest';
import { z } from 'astro/zod';
import { makePostSchema } from '../src/lib/schema';

const schema = makePostSchema(() => z.string(), z.array(z.string()).min(1));
const valid = {
  title: 'T', summary: 'S', status: 'active', fields: ['game-dev'],
  type: 'personal', date: '2025-01-01',
};

describe('post schema', () => {
  it('accepts a valid post with defaults', () => {
    const r = schema.parse(valid);
    expect(r.draft).toBe(false);
    expect(r.tags).toEqual([]);
  });
  it('rejects bad status', () => {
    expect(schema.safeParse({ ...valid, status: 'finshed' }).success).toBe(false);
  });
  it('rejects empty fields', () => {
    expect(schema.safeParse({ ...valid, fields: [] }).success).toBe(false);
  });
  it('rejects missing summary', () => {
    const { summary, ...rest } = valid;
    expect(schema.safeParse(rest).success).toBe(false);
  });
  it('rejects bad type', () => {
    expect(schema.safeParse({ ...valid, type: 'hobby' }).success).toBe(false);
  });
  it('takes started as year and month only', () => {
    expect(schema.parse({ ...valid, started: '2022-07' }).started).toBe('2022-07');
    expect(schema.safeParse({ ...valid, started: '2022-13' }).success).toBe(false);
    expect(schema.safeParse({ ...valid, started: 'July 2022' }).success).toBe(false);
  });
});
