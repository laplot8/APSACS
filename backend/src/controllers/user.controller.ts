import { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { HTTP_STATUS } from '../utils/constants.util';
import logger from '../utils/logger.util';

export class UserController {
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        status: req.query.status,
        role: req.query.role,
        search: req.query.search,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      };

      const result = await userService.getAllUsers(filters);
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: result.users,
        meta: result.meta,
      });
    } catch (error: any) {
      logger.error('Get users error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getUserById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const isAdmin = !!req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
      if (!req.user || (req.user.id !== req.params.id && !isAdmin)) {
        res.status(HTTP_STATUS.FORBIDDEN).json({ success:false, message:'Forbidden' });
        return;
      }
      const user = await userService.getUserById(req.params.id);
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: user,
      });
    } catch (error: any) {
      logger.error('Get user error:', error);
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.params.id || req.user?.id;
      const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
      if (req.user && userId !== req.user.id && !isAdmin) { res.status(403).json({ success:false, message:'Forbidden' }); return; }
      if (!userId) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: 'User ID required',
        });
        return;
      }

      const user = await userService.updateUser(userId, req.body);
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Update user error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateUserRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await userService.updateUserRole(
        req.params.id,
        req.body.role,
        req.user!.id
      );
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User role updated successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Update role error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async approveUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await userService.approveUser(req.params.id, req.user!.id);
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User approved successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Approve user error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async rejectUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await userService.rejectUser(
        req.params.id,
        req.body.reason,
        req.user!.id
      );
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User rejected successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Reject user error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      await userService.deleteUser(req.params.id, req.user!.id);
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete user error:', error);
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getPendingApprovals(req: Request, res: Response): Promise<void> {
    try {
      const users = await userService.getPendingApprovals();
      
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: users,
      });
    } catch (error: any) {
      logger.error('Get pending approvals error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export const userController = new UserController();