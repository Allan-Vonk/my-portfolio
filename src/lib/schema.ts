import { z } from 'astro/zod';

export const STATUSES = ['active', 'finished'] as const;
export const POST_TYPES = ['personal', 'work', 'school', 'game-jam'] as const;

/** image/fieldsSchema are injected so tests can run without the Astro runtime. */
export function makePostSchema<I extends z.ZodTypeAny, F extends z.ZodTypeAny>(image: () => I, fieldsSchema: F) {
  return z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(STATUSES),
    fields: fieldsSchema,
    tags: z.array(z.string()).default([]),
    type: z.enum(POST_TYPES),
    date: z.coerce.date(),
    banner: image().optional(),
    /** CSS object-position for cropping the banner, e.g. 'center top'. */
    bannerPosition: z.string().default('center 40%'),
    role: z.string().optional(),
    period: z.string().optional(),
    /** Home page tree: start month, short title and one short line. */
    started: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    short: z.string().optional(),
    line: z.string().optional(),
    stack: z.array(z.string()).optional(),
    languages: z.record(z.string(), z.number()).optional(),
    demo: z.object({ label: z.string(), href: z.string() }).optional(),
    source: z.string().url().optional(),
    draft: z.boolean().default(false),
  });
}

export const fieldSchema = z.object({
  name: z.string(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  order: z.number(),
});
