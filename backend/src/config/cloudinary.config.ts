import { v2 as cloudinary } from 'cloudinary';
import { env } from './environment';
import logger from '../utils/logger.util';

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  logger.info('Cloudinary initialized successfully');
} else {
  logger.warn('Cloudinary credentials not configured; media uploads will use fallback storage');
}

export { cloudinary };
