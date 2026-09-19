import { z } from 'zod'; import { ROLES } from '../utils/constants.util';
export const updateUserSchema=z.object({body:z.object({name:z.string().trim().min(2).max(100).optional(),department:z.string().max(100).optional(),designation:z.string().max(100).optional(),qualifications:z.array(z.string().max(150)).max(20).optional(),phone:z.string().max(30).optional(),address:z.string().max(500).optional(),profilePicture:z.string().max(2000000).optional()})});
export const updateUserRoleSchema=z.object({body:z.object({role:z.enum([ROLES.ADMIN,ROLES.PRINCIPAL,ROLES.HEAD_OF_DEPARTMENT,ROLES.TEACHER,ROLES.STUDENT,ROLES.ALUMNI])})});
export const approveUserSchema=z.object({body:z.object({reason:z.string().trim().max(500).optional()})});
