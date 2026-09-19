import { Request, Response } from 'express';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.config';
import { env } from '../config/environment';
import logger from '../utils/logger.util';
import path from 'path';
import fs from 'fs';

export const ALLOWED_FOLDERS = new Set([
  'general',
  'sliders',
  'announcements',
  'news',
  'gallery',
  'gallery/images',
  'gallery/videos',
  'gallery/thumbnails',
  'teachers',
  'admissions',
  'branding',
  'posts',
  'avatars',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.mp4',
  '.webm',
  '.ogg',
  '.pdf',
]);

function validateFolder(rawFolder?: unknown): { valid: boolean; folder: string } {
  if (rawFolder === undefined || rawFolder === null || rawFolder === '') {
    return { valid: true, folder: 'general' };
  }
  if (typeof rawFolder !== 'string') {
    return { valid: false, folder: '' };
  }
  const clean = rawFolder.trim().replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\/|\/$/g, '');
  if (ALLOWED_FOLDERS.has(clean)) {
    return { valid: true, folder: clean };
  }
  return { valid: false, folder: '' };
}

function isValidFileSignature(buffer: Buffer, ext: string): boolean {
  if (!buffer || buffer.length < 4) return false;
  // JPEG: FF D8 FF
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  // PNG: 89 50 4E 47
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  // GIF: 47 49 46 38
  if (ext === '.gif') {
    return buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38;
  }
  // WebP: RIFF ... WEBP
  if (ext === '.webp') {
    return (
      buffer.length >= 12 &&
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    );
  }
  // PDF: 25 50 44 46 (%PDF)
  if (ext === '.pdf') {
    return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
  }
  // MP4: bytes 4-7 equal 'ftyp'
  if (ext === '.mp4') {
    return (
      buffer.length >= 8 &&
      buffer[4] === 0x66 &&
      buffer[5] === 0x74 &&
      buffer[6] === 0x79 &&
      buffer[7] === 0x70
    );
  }
  // WebM: 1A 45 DF A3
  if (ext === '.webm') {
    return buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
  }
  // OGG: 4F 67 67 53 (OggS)
  if (ext === '.ogg') {
    return buffer[0] === 0x4f && buffer[1] === 0x67 && buffer[2] === 0x67 && buffer[3] === 0x53;
  }
  return false;
}

export const signUpload = async (req: Request, res: Response): Promise<void> => {
  try {
    const { valid, folder } = validateFolder(req.body.folder);
    if (!valid) {
      res.status(400).json({
        success: false,
        message: 'Invalid upload folder destination. Allowed folders: ' + Array.from(ALLOWED_FOLDERS).join(', '),
      });
      return;
    }

    if (!isCloudinaryConfigured) {
      res.status(200).json({
        success: false,
        configured: false,
        message: 'Cloudinary is not configured on the server. Please use local upload fallback.',
      });
      return;
    }

    const targetFolder = `${env.CLOUDINARY_FOLDER}/${folder}`.replace(/\/+/g, '/');
    const timestamp = Math.round(new Date().getTime() / 1000);

    const paramsToSign: Record<string, any> = {
      timestamp,
      folder: targetFolder,
    };

    if (typeof req.body.transformation === 'string' && /^[a-zA-Z0-9_,:-]+$/.test(req.body.transformation)) {
      paramsToSign.transformation = req.body.transformation;
    }

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      env.CLOUDINARY_API_SECRET
    );

    res.status(200).json({
      success: true,
      configured: true,
      data: {
        signature,
        timestamp,
        apiKey: env.CLOUDINARY_API_KEY,
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        folder: targetFolder,
      },
    });
  } catch (error) {
    logger.error('Failed to sign upload request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate upload signature',
    });
  }
};

export const uploadMedia = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file provided' });
      return;
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      res.status(400).json({ success: false, message: 'Unsupported file extension' });
      return;
    }

    if (!isValidFileSignature(req.file.buffer, ext)) {
      res.status(400).json({
        success: false,
        message: 'Invalid file content: file header does not match the declared extension.',
      });
      return;
    }

    const { valid, folder } = validateFolder(req.body.folder);
    if (!valid) {
      res.status(400).json({
        success: false,
        message: 'Invalid upload folder destination. Allowed folders: ' + Array.from(ALLOWED_FOLDERS).join(', '),
      });
      return;
    }

    if (isCloudinaryConfigured) {
      // Upload buffer directly to Cloudinary
      const targetFolder = `${env.CLOUDINARY_FOLDER}/${folder}`.replace(/\/+/g, '/');
      const isVideo = req.file.mimetype.startsWith('video/');
      const isRaw = req.file.mimetype === 'application/pdf';
      const resourceType = isVideo ? 'video' : isRaw ? 'raw' : 'image';

      const uploadPromise = new Promise<{
        secure_url: string;
        public_id: string;
        format?: string;
        resource_type: string;
      }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: targetFolder,
            resource_type: resourceType,
          },
          (error, result) => {
            if (error || !result) {
              return reject(error || new Error('Upload to Cloudinary failed'));
            }
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
              format: result.format,
              resource_type: result.resource_type,
            });
          }
        );
        stream.end(req.file!.buffer);
      });

      const result = await uploadPromise;
      res.status(200).json({
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          resourceType: result.resource_type,
          storage: 'cloudinary',
        },
      });
      return;
    }

    // Fallback: save to local disk
    const uploadDir = path.resolve(process.cwd(), env.UPLOAD_PATH);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const safeBaseName = path.basename(req.file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
    const filename = `${Date.now()}-${safeBaseName}${ext}`;
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, req.file.buffer);

    const localUrl = `/uploads/${filename}`;
    res.status(200).json({
      success: true,
      data: {
        url: localUrl,
        publicId: filename,
        storage: 'local',
      },
    });
  } catch (error) {
    logger.error('Failed to process upload:', error);
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to upload media',
    });
  }
};

export const deleteMedia = async (req: Request, res: Response): Promise<void> => {
  try {
    const { publicId, resourceType = 'image' } = req.body;
    if (!publicId || typeof publicId !== 'string') {
      res.status(400).json({ success: false, message: 'publicId is required' });
      return;
    }

    if (!/^[a-zA-Z0-9_\-\/.]+$/.test(publicId) || publicId.includes('..')) {
      res.status(400).json({ success: false, message: 'Invalid publicId' });
      return;
    }

    const validResourceTypes = new Set(['image', 'video', 'raw']);
    if (!validResourceTypes.has(resourceType)) {
      res.status(400).json({ success: false, message: 'Invalid resourceType' });
      return;
    }

    const isCloudinaryId = publicId.includes('/') || (!publicId.startsWith('local-') && !/\.(jpe?g|png|webp|gif|pdf|mp4|webm|ogg)$/i.test(publicId));
    if (isCloudinaryId) {
      const allowedPrefix = `${env.CLOUDINARY_FOLDER}/`;
      if (!publicId.startsWith(allowedPrefix)) {
        res.status(403).json({
          success: false,
          message: `Forbidden: asset is outside the authorized folder prefix (${allowedPrefix})`,
        });
        return;
      }

      if (isCloudinaryConfigured) {
        const result = await cloudinary.uploader.destroy(publicId, {
          resource_type: resourceType as 'image' | 'video' | 'raw',
        });

        res.status(200).json({
          success: true,
          message: 'Media deleted from Cloudinary',
          result,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Media deleted successfully',
      });
      return;
    }

    // If it's a local file in uploads/
    const safeFilename = path.basename(publicId);
    const uploadsRoot = path.resolve(process.cwd(), env.UPLOAD_PATH);
    const localFilePath = path.resolve(uploadsRoot, safeFilename);

    // Prevent directory traversal attacks
    if (localFilePath.startsWith(uploadsRoot) && fs.existsSync(localFilePath)) {
      try {
        fs.unlinkSync(localFilePath);
      } catch (err) {
        logger.warn('Could not delete local file:', err);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Media deleted successfully',
    });
  } catch (error) {
    logger.error('Failed to delete media:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete media',
    });
  }
};
