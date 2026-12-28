import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1).max(100),
    date: z.coerce.date(),
    description: z.string().max(180).optional(),
    author: z.string().min(1).default('张然'),
    group: z.enum(['contract-commercial', 'labor-employment', 'compliance-governance', 'non-litigation-due-diligence', 'family-matrimonial']),
    categories: z.array(z.string().min(1)).min(1).max(2),
    tags: z.array(z.string().min(1)).max(8).default([]),
    originalUrl: z.string().url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
