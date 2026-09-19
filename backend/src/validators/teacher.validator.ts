import { z } from 'zod';

export const createTeacherSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    designation: z.string().min(2),
    department: z.string().min(1),
    qualification: z.string().min(2),
    experience: z.coerce.number().int().min(0),
    achievement: z.string().optional(),
    email: z.string().email(),
    active: z.coerce.boolean().default(true),
  }),
});

export const updateTeacherSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    designation: z.string().min(2).optional(),
    department: z.string().min(1).optional(),
    qualification: z.string().min(2).optional(),
    experience: z.coerce.number().int().min(0).optional(),
    achievement: z.string().optional(),
    email: z.string().email().optional(),
    active: z.coerce.boolean().optional(),
  }),
});