import fs from 'fs';
import path from 'path';
import { Request } from 'express';
import { env } from '../config/environment';
import { ensureDirectoryExists, getFileUrl } from '../utils/helpers.util';

export class UploadService {
  async saveFile(file: Express.Multer.File, req: Request): Promise<string> {
    const relative = path.relative(path.resolve(process.cwd(), env.UPLOAD_PATH), file.path).split(path.sep).join('/');
    return getFileUrl(req, relative);
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const filename = path.basename(fileUrl);
      const possiblePaths = [
        path.join(env.UPLOAD_PATH, 'images', filename),
        path.join(env.UPLOAD_PATH, 'documents', filename),
      ];

      for (const filePath of possiblePaths) {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          break;
        }
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  async uploadImage(file: Express.Multer.File, req: Request): Promise<{ url: string }> {
    const url = await this.saveFile(file, req);
    return { url };
  }

  async uploadDocument(file: Express.Multer.File, req: Request): Promise<{ url: string }> {
    const url = await this.saveFile(file, req);
    return { url };
  }
}

export const uploadService = new UploadService();