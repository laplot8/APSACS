import { z } from 'zod';
import { NEWS_CATEGORIES } from '../utils/constants.util';

export const createNewsSchema = z.object({
  body: z.object({
    title: z.string().min(5),
    content: z.string().min(20),
    summary: z.string().min(10).optional(),
    category: z.enum([
      NEWS_CATEGORIES.ACADEMIC,
      NEWS_CATEGORIES.SPORTS,
      NEWS_CATEGORIES.CULTURAL,
      NEWS_CATEGORIES.ACHIEVEMENT,
      NEWS_CATEGORIES.GENERAL,
    ]),
    important: z.boolean().default(false),
    date: z.string().optional(),
    active: z.boolean().default(true),
  }),
});

export const updateNewsSchema = z.object({
  body: z.object({
    title: z.string().min(5).optional(),
    content: z.string().min(20).optional(),
    summary: z.string().min(10).optional(),
    category: z.enum([
      NEWS_CATEGORIES.ACADEMIC,
      NEWS_CATEGORIES.SPORTS,
      NEWS_CATEGORIES.CULTURAL,
      NEWS_CATEGORIES.ACHIEVEMENT,
      NEWS_CATEGORIES.GENERAL,
    ]).optional(),
    important: z.boolean().optional(),
    date: z.string().optional(),
    active: z.boolean().optional(),
  }),
});