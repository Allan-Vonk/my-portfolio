import { getCollection } from 'astro:content';
import { isPublished, fieldCounts, readingTime, resolveFields } from './posts';

/** The only place that reads posts, so a draft can't slip onto a page. */
export async function publishedPosts() {
  return (await getCollection('posts')).filter((p) => isPublished(p, import.meta.env.PROD));
}

/** Published posts + all fields, with field refs validated and read times computed. */
export async function loadSite() {
  const posts = await publishedPosts();
  const fields = await getCollection('fields');
  const fieldsById = new Map(fields.map((f) => [f.id, f]));
  for (const p of posts) resolveFields(p, fieldsById);
  const counts = fieldCounts(posts);
  const readTimes = new Map(posts.map((p) => [p.id, readingTime(p.body ?? '')]));
  return { posts, fields, fieldsById, counts, readTimes };
}
