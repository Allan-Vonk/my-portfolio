type WithFields = { data: { fields: { id: string }[] } };
type WithDate = { data: { date: Date } };

export function isPublished(p: { data: { draft: boolean } }, isProd: boolean): boolean {
  return !(isProd && p.data.draft);
}

export function sortByDate<T extends WithDate>(posts: T[]): T[] {
  return [...posts].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function groupByStatus<T extends WithDate & { data: { status: string } }>(
  posts: T[],
): { active: T[]; finished: T[] } {
  const sorted = sortByDate(posts);
  return {
    active: sorted.filter((p) => p.data.status === 'active'),
    finished: sorted.filter((p) => p.data.status === 'finished'),
  };
}

export function fieldCounts(posts: WithFields[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of posts) for (const f of p.data.fields) m.set(f.id, (m.get(f.id) ?? 0) + 1);
  return m;
}

export function postsInField<T extends WithFields>(posts: T[], fieldId: string): T[] {
  return posts.filter((p) => p.data.fields.some((f) => f.id === fieldId));
}

export function related<T extends WithFields & WithDate & { id: string }>(
  post: T,
  posts: T[],
  limit = 3,
): T[] {
  const mine = new Set(post.data.fields.map((f) => f.id));
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, shared: p.data.fields.filter((f) => mine.has(f.id)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || b.p.data.date.getTime() - a.p.data.date.getTime())
    .slice(0, limit)
    .map((x) => x.p);
}

export function readingTime(body: string): number {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/<[^>]*>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function primaryField(post: WithFields): string {
  return post.data.fields[0].id;
}

export function resolveFields<F extends { id: string }>(
  post: { id: string; data: { fields: { id: string }[] } },
  fieldsById: Map<string, F>,
): F[] {
  return post.data.fields.map((r) => {
    const f = fieldsById.get(r.id);
    if (!f) throw new Error(`Post "${post.id}" references unknown field "${r.id}"`);
    return f;
  });
}
