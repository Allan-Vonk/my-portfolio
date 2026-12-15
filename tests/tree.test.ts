import { describe, it, expect } from 'vitest';
import { layoutTree, startedYear, STAGE, NODE, CARD, LIMBS, type TreeItem } from '../src/lib/tree';

// Same spread as the site today, drafts included.
const today: Record<string, number> = { 'game-dev': 3, backend: 2, graphics: 4, hardware: 1, ai: 3 };
const make = (counts: Record<string, number>): TreeItem[] =>
  Object.entries(counts).flatMap(([field, n], f) =>
    Array.from({ length: n }, (_, i) => ({ id: `${field}-${i}`, field, started: 2021 + f + i / 10 })));

type Box = { id: string; l: number; r: number; t: number; b: number };
function boxes(items: TreeItem[]): Box[] {
  const limbs = layoutTree(items);
  return [
    ...limbs.flatMap((l) => l.branches.flatMap((b) => b.nodes)).map((n) => ({
      id: n.id, l: n.x - NODE.w / 2, r: n.x + NODE.w / 2, t: n.y - NODE.up, b: n.y + NODE.down,
    })),
    { id: 'person-card', l: 0, r: CARD.w, t: 0, b: CARD.h },
  ];
}
function expectClear(bs: Box[]) {
  for (const a of bs) {
    expect(a.l, a.id).toBeGreaterThanOrEqual(0);
    expect(a.r, a.id).toBeLessThanOrEqual(STAGE.w);
    expect(a.t, a.id).toBeGreaterThanOrEqual(0);
    expect(a.b, a.id).toBeLessThanOrEqual(STAGE.h);
    for (const b of bs) if (a.id < b.id) {
      expect(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t, `${a.id} overlaps ${b.id}`).toBe(true);
    }
  }
}

describe('layoutTree', () => {
  it('places every project without overlap', () => {
    const bs = boxes(make(today));
    expect(bs.length).toBe(14);
    expectClear(bs);
  });

  it('has room for one more project on every branch', () => {
    expectClear(boxes(make(Object.fromEntries(Object.entries(today).map(([k, n]) => [k, n + 1])))));
  });

  it('puts older projects nearer the trunk', () => {
    const items = make(today).reverse();
    const started = new Map(items.map((i) => [i.id, i.started]));
    for (const l of layoutTree(items)) for (const b of l.branches) {
      const dist = b.nodes.map((n) => Math.hypot(n.x - 700, n.y - l.y));
      expect(dist).toEqual([...dist].sort((x, y) => x - y));
      const t = b.nodes.map((n) => started.get(n.id)!);
      expect(t).toEqual([...t].sort((x, y) => x - y));
    }
  });

  it('labels a branch with the year of its first project and skips empty fields', () => {
    const limbs = layoutTree([{ id: 'a', field: 'ai', started: 2026.75 }]);
    expect(limbs.map((l) => [l.field, l.since])).toEqual([['ai', 2026]]);
  });

  it('fails clearly for a full branch or an unknown field', () => {
    expect(() => layoutTree(make({ hardware: 9 }))).toThrow(/hardware.*full/);
    expect(() => layoutTree(make({ cooking: 1 }))).toThrow(/cooking.*src\/lib\/tree\.ts/);
    expect(Object.keys(LIMBS)).not.toContain('cooking');
  });
});

describe('startedYear', () => {
  it('uses the started month, or the post date without one', () => {
    expect(startedYear('2022-07', new Date('2024-03-24'))).toBe(2022.5);
    expect(startedYear(undefined, new Date('2024-07-01'))).toBe(2024.5);
  });
});
