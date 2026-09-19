import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";
import { HTTP_STATUS, ERROR_MESSAGES, ROLES } from "../utils/constants.util";

export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: ERROR_MESSAGES.UNAUTHORIZED,
        });
        return;
      }

      if (
        !allowedRoles.includes(req.user.role) &&
        req.user.role !== ROLES.SUPER_ADMIN
      ) {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: ERROR_MESSAGES.FORBIDDEN,
        });
        return;
      }

      next();
    } catch (error) {
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      });
    }
  };
};

// Specific role checks
export const isAdmin = authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN);
export const isSuperAdmin = authorize(ROLES.SUPER_ADMIN);
export const isTeacherOrAbove = authorize(
  ROLES.TEACHER,
  ROLES.HEAD_OF_DEPARTMENT,
  ROLES.PRINCIPAL,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
);
export const isApprovedUser = authorize(
  ROLES.STUDENT,
  ROLES.ALUMNI,
  ROLES.TEACHER,
  ROLES.HEAD_OF_DEPARTMENT,
  ROLES.PRINCIPAL,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
);
