import multer from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/environment';
import { HTTP_STATUS } from '../utils/constants.util';
import { ensureDirectoryExists, sanitizeFilename } from '../utils/helpers.util';

const extensionByMime: Record<string,string> = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const subfolder = file.mimetype.startsWith('image/') ? 'images' : 'documents';
    const uploadPath = path.resolve(process.cwd(), env.UPLOAD_PATH, subfolder);
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeBase = sanitizeFilename(path.basename(file.originalname, path.extname(file.originalname))).slice(0, 80) || 'upload';
    cb(null, `${safeBase}-${suffix}${extensionByMime[file.mimetype] || ''}`);
  },
});

const allowed=(types:string[]) => (_req:Request,file:Express.Multer.File,cb:multer.FileFilterCallback) => {
  if(types.includes(file.mimetype) && extensionByMime[file.mimetype]) cb(null,true);
  else cb(new Error('Unsupported file type'));
};

const limits = { fileSize: env.MAX_FILE_SIZE, files: 1 };
export const upload = multer({storage,fileFilter:allowed([...env.ALLOWED_IMAGE_TYPES,...env.ALLOWED_DOC_TYPES]),limits});
export const uploadImage = multer({storage,fileFilter:allowed(env.ALLOWED_IMAGE_TYPES),limits});
export const uploadDocument = multer({storage,fileFilter:allowed(env.ALLOWED_DOC_TYPES),limits});
export const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.max(env.MAX_FILE_SIZE, 50 * 1024 * 1024), files: 1 },
});

export const handleMulterError=(err:any,_req:Request,res:Response,next:NextFunction)=>{
  if(!err){next();return;}
  if(err instanceof multer.MulterError){
    res.status(HTTP_STATUS.BAD_REQUEST).json({success:false,message:err.code==='LIMIT_FILE_SIZE'?`File too large. Max size: ${env.MAX_FILE_SIZE/1024/1024}MB`:'Invalid upload request'});
    return;
  }
  res.status(HTTP_STATUS.BAD_REQUEST).json({success:false,message:'Unsupported or invalid upload'});
};
