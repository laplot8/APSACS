import { z } from 'zod';
const password = z.string().min(8).max(128).regex(/[A-Z]/,'Password must include an uppercase letter').regex(/[a-z]/,'Password must include a lowercase letter').regex(/[0-9]/,'Password must include a number');
export const loginSchema=z.object({body:z.object({email:z.string().email(),password:z.string().min(1).max(128)})});
export const registerSchema=z.object({body:z.object({name:z.string().trim().min(2).max(100),email:z.string().email(),password,dateOfBirth:z.string().optional(),batch:z.string().max(20).optional(),role:z.enum(['student','alumni','STUDENT','ALUMNI']).optional(),securityQuestion:z.string().max(200).optional(),securityAnswer:z.string().min(2).max(200).optional()})});
export const refreshTokenSchema=z.object({body:z.object({refreshToken:z.string().min(20)})});
export const forgotPasswordSchema=z.object({body:z.object({email:z.string().email(),dateOfBirth:z.string().min(8).optional()})});
export const verifySecuritySchema=z.object({body:z.object({challengeToken:z.string().min(20),answer:z.string().min(1).max(200),dateOfBirth:z.string().min(8).optional()})});
export const resetPasswordSchema=z.object({body:z.object({resetToken:z.string().min(20),newPassword:password})});
export const logoutSchema=z.object({body:z.object({refreshToken:z.string().min(20).optional()})});

export const googleSchema=z.object({body:z.object({credential:z.string().min(20).max(10000)})});
