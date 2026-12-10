import { describe, it, expect } from 'vitest';
import {
  isPublished, sortByDate, groupByStatus, fieldCounts, postsInField,
  related, readingTime, primaryField,
} from '../src/lib/posts';
import { languageColor } from '../src/lib/languages';

const mk = (slug: string, date: string, fields: string[], status = 'active', draft = false) => ({
  id: slug,
  data: {
    date: new Date(date),
    status,
    draft,
    fields: fields.map((id) => ({ id, collection: 'fields' })),
  },
});

describe('posts helpers', () => {
  it('sortByDate is newest first', () => {
    const r = sortByDate([mk('a', '2024-01-01', ['x']), mk('b', '2025-01-01', ['x'])]);
    expect(r.map((p) => p.id)).toEqual(['b', 'a']);
  });

  it('groupByStatus buckets and sorts newest-first', () => {
    const g = groupByStatus([
      mk('a', '2023-01-01', ['x'], 'active'),
      mk('b', '2024-01-01', ['x'], 'finished'),
      mk('c', '2025-01-01', ['x'], 'active'),
      mk('d', '2022-01-01', ['x'], 'finished'),
    ] as any);
    expect(g.active.map((p: any) => p.id)).toEqual(['c', 'a']);
    expect(g.finished.map((p: any) => p.id)).toEqual(['b', 'd']);
  });

  it('isPublished hides drafts only in production', () => {
    expect(isPublished({ data: { draft: true } }, true)).toBe(false);
    expect(isPublished({ data: { draft: true } }, false)).toBe(true);
    expect(isPublished({ data: { draft: false } }, true)).toBe(true);
    expect(isPublished({ data: { draft: false } }, false)).toBe(true);
  });

  it('fieldCounts counts by field id', () => {
    const c = fieldCounts([mk('a', '2024-01-01', ['game-dev', 'embedded']), mk('b', '2024-01-02', ['game-dev'])]);
    expect(c.get('game-dev')).toBe(2);
    expect(c.get('embedded')).toBe(1);
  });

  it('postsInField filters by field id', () => {
    const ps = [mk('a', '2024-01-01', ['x', 'y']), mk('b', '2024-01-02', ['y'])];
    expect(postsInField(ps, 'x').map((p) => p.id)).toEqual(['a']);
    expect(postsInField(ps, 'y')).toHaveLength(2);
  });

  it('primaryField returns first field id', () => {
    expect(primaryField(mk('a', '2024-01-01', ['x', 'y']))).toBe('x');
  });

  it('related excludes self, prefers more shared fields, respects limit', () => {
    const self = mk('self', '2024-01-01', ['a', 'b']);
    const one = mk('one', '2025-06-01', ['a']);
    const two = mk('two', '2020-01-01', ['a', 'b']);
    const none = mk('none', '2025-01-01', ['z']);
    const r = related(self, [self, one, two, none]);
    expect(r.map((p) => p.id)).toEqual(['two', 'one']);
    expect(related(self, [self, one, two, none], 1).map((p) => p.id)).toEqual(['two']);
  });

  it('readingTime', () => {
    expect(readingTime('word '.repeat(400))).toBe(2);
    expect(readingTime('```js\n' + 'code '.repeat(1000) + '\n```\n' + 'word '.repeat(200))).toBe(1);
    expect(readingTime('')).toBe(1);
    expect(readingTime('<Foo bar="baz qux" /> ' + 'word '.repeat(400))).toBe(2);
  });

  it('languageColor', () => {
    expect(languageColor('C#')).toBe('#178600');
    expect(languageColor('Cobol')).toBe('#8b949e');
  });
});

import { resolveFields } from '../src/lib/posts';
describe('resolveFields', () => {
  const f = (id: string) => ({ id, data: { name: id } }) as any;
  it('maps references to entries in order', () => {
    const m = new Map([['a', f('a')], ['b', f('b')]]);
    const post = { id: 'p', data: { fields: [{ id: 'b' }, { id: 'a' }] } } as any;
    expect(resolveFields(post, m).map((x) => x.id)).toEqual(['b', 'a']);
  });
  it('throws on unknown field', () => {
    const post = { id: 'p', data: { fields: [{ id: 'gamedev' }] } } as any;
    expect(() => resolveFields(post, new Map())).toThrow('Post "p" references unknown field "gamedev"');
  });
});
