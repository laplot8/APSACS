import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { uploadService } from '../services/upload.service';
import { HTTP_STATUS } from '../utils/constants.util';
import logger from '../utils/logger.util';

export class TeacherController {
  async getAllTeachers(req: Request, res: Response): Promise<void> {
    try {
      const { department, active, page = 1, limit = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (department) where.department = department;
      where.active = true;

      const [teachers, total] = await Promise.all([
        prisma.teacher.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { name: 'asc' },
        }),
        prisma.teacher.count({ where }),
      ]);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: teachers,
        meta: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Get teachers error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getAllTeachersAdmin(req: Request, res: Response): Promise<void> {
    try {
      const { department, page = 1, limit = 500 } = req.query;
      const safeLimit = Math.min(500, Math.max(1, Number(limit) || 500));
      const safePage = Math.max(1, Number(page) || 1);
      const where: any = {};
      if (department) where.department = department;
      const [teachers,total] = await Promise.all([prisma.teacher.findMany({where,skip:(safePage-1)*safeLimit,take:safeLimit,orderBy:{name:'asc'}}),prisma.teacher.count({where})]);
      res.status(HTTP_STATUS.OK).json({success:true,data:teachers,meta:{page:safePage,limit:safeLimit,total,totalPages:Math.ceil(total/safeLimit)}});
    } catch (error) {
      logger.error('Get all teachers admin error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({success:false,message:'Unable to load teachers'});
    }
  }

  async getTeacherById(req: Request, res: Response): Promise<void> {
    try {
      const teacher = await prisma.teacher.findUnique({
        where: { id: req.params.id },
      });

      if (!teacher) {
        res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Teacher not found',
        });
        return;
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: teacher,
      });
    } catch (error: any) {
      logger.error('Get teacher error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  async createTeacher(req: Request, res: Response): Promise<void> {
    try {
      let photoUrl = '';
      if (req.file) {
        photoUrl = await uploadService.saveFile(req.file, req);
      }

      const teacher = await prisma.teacher.create({
        data: {
          ...req.body,
          photo: photoUrl || undefined,
          experience: Number(req.body.experience),
        },
      });

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: 'Teacher created successfully',
        data: teacher,
      });
    } catch (error: any) {
      logger.error('Create teacher error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateTeacher(req: Request, res: Response): Promise<void> {
    try {
      const existing = await prisma.teacher.findUnique({
        where: { id: req.params.id },
      });

      if (!existing) {
        res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Teacher not found',
        });
        return;
      }

      let photoUrl = existing.photo;
      if (req.file) {
        if (existing.photo) {
          await uploadService.deleteFile(existing.photo);
        }
        photoUrl = await uploadService.saveFile(req.file, req);
      }

      const teacher = await prisma.teacher.update({
        where: { id: req.params.id },
        data: {
          ...req.body,
          photo: photoUrl,
          experience: req.body.experience ? Number(req.body.experience) : undefined,
        },
      });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Teacher updated successfully',
        data: teacher,
      });
    } catch (error: any) {
      logger.error('Update teacher error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteTeacher(req: Request, res: Response): Promise<void> {
    try {
      const teacher = await prisma.teacher.findUnique({
        where: { id: req.params.id },
      });

      if (!teacher) {
        res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Teacher not found',
        });
        return;
      }

      if (teacher.photo) {
        await uploadService.deleteFile(teacher.photo);
      }

      await prisma.teacher.delete({
        where: { id: req.params.id },
      });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Teacher deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete teacher error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  async toggleTeacherStatus(req: Request, res: Response): Promise<void> {
    try {
      const teacher = await prisma.teacher.update({
        where: { id: req.params.id },
        data: { active: req.body.active },
      });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: `Teacher ${req.body.active ? 'activated' : 'deactivated'} successfully`,
        data: teacher,
      });
    } catch (error: any) {
      logger.error('Toggle teacher status error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export const teacherController = new TeacherController();