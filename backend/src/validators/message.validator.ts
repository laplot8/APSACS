import { z } from 'zod';

export const createMessageSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
    email: z.string().trim().email('Valid email is required').max(150, 'Email is too long'),
    phone: z.string().trim().max(30, 'Phone number is too long').optional().or(z.literal('')).nullable(),
    subject: z.string().trim().max(200, 'Subject is too long').optional().or(z.literal('')).nullable(),
    message: z.string().trim().min(1, 'Message is required').max(5000, 'Message is too long'),
  }),
});
