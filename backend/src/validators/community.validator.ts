import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    content: z.string().trim().min(1, 'Post content is required').max(10000, 'Post content is too long'),
    image: z.string().trim().max(1000).optional().or(z.literal('')).nullable(),
    videoUrl: z.string().trim().max(1000).optional().or(z.literal('')).nullable(),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    content: z.string().trim().min(1, 'Post content cannot be empty').max(10000, 'Post content is too long').optional(),
    image: z.string().trim().max(1000).optional().or(z.literal('')).nullable(),
    videoUrl: z.string().trim().max(1000).optional().or(z.literal('')).nullable(),
  }),
});

export const addCommentSchema = z.object({
  body: z.object({
    content: z.string().trim().min(1, 'Comment content is required').max(2000, 'Comment is too long'),
  }),
});
