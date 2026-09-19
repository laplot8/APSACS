import { z } from 'zod';

export const createAdmissionApplicationSchema = z.object({
  body: z.object({
    applicantName: z.string().trim().min(1).max(100).optional(),
    name: z.string().trim().min(1).max(100).optional(),
    fatherName: z.string().trim().max(100).optional().or(z.literal('')).nullable(),
    email: z.string().trim().email().max(150).optional().or(z.literal('')).nullable(),
    phone: z.string().trim().max(30).optional().or(z.literal('')).nullable(),
    classApplied: z.string().trim().max(50).optional().or(z.literal('')).nullable(),
    class: z.string().trim().max(50).optional().or(z.literal('')).nullable(),
    dateOfBirth: z.string().optional().or(z.literal('')).nullable(),
    address: z.string().trim().max(300).optional().or(z.literal('')).nullable(),
    notes: z.string().trim().max(2000).optional().or(z.literal('')).nullable(),
  }).refine((data) => Boolean(data.applicantName || data.name), {
    message: 'Applicant name is required',
    path: ['applicantName'],
  }),
});
