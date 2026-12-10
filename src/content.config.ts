import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { makePostSchema, fieldSchema } from './lib/schema';

const posts = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) => makePostSchema(image, z.array(reference('fields')).min(1)),
});

const fields = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/fields' }),
  schema: fieldSchema,
});

export const collections = { posts, fields };
