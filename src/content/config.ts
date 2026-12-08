import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    url: z.string().url().optional(),
    repo: z.string().url().optional(),
    tech: z.array(z.string()).default([]),
    icon: z.string().optional(),
    highlight: z.boolean().default(false),
    order: z.number().default(100),
  }),
});

export const collections = { projects };
