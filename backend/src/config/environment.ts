import dotenv from 'dotenv'; import path from 'path';
dotenv.config({path:path.join(process.cwd(),'.env')});
const parseList=(value:string|undefined,fallback:string[])=>value?.split(',').map(v=>v.trim()).filter(Boolean)||fallback;
export const env={
 NODE_ENV:process.env.NODE_ENV||'development', PORT:Number(process.env.PORT||5000), API_PREFIX:process.env.API_PREFIX||'/api/v1', DATABASE_URL:process.env.DATABASE_URL||'',
 JWT_SECRET:process.env.JWT_SECRET||'', JWT_EXPIRES_IN:process.env.JWT_EXPIRES_IN||'15m', JWT_REFRESH_SECRET:process.env.JWT_REFRESH_SECRET||'', JWT_REFRESH_EXPIRES_IN:process.env.JWT_REFRESH_EXPIRES_IN||'7d', BCRYPT_SALT_ROUNDS:Number(process.env.BCRYPT_SALT_ROUNDS||12),
 UPLOAD_PATH:process.env.UPLOAD_PATH||'uploads', MAX_FILE_SIZE:Number(process.env.MAX_FILE_SIZE||5242880), ALLOWED_IMAGE_TYPES:parseList(process.env.ALLOWED_IMAGE_TYPES,['image/jpeg','image/png','image/webp']), ALLOWED_DOC_TYPES:parseList(process.env.ALLOWED_DOC_TYPES,['application/pdf']),
 FRONTEND_URLS:parseList(process.env.FRONTEND_URLS||process.env.FRONTEND_URL,['http://localhost:8080','http://localhost:5173']), RATE_LIMIT_WINDOW_MS:Number(process.env.RATE_LIMIT_WINDOW_MS||900000), RATE_LIMIT_MAX_REQUESTS:Number(process.env.RATE_LIMIT_MAX_REQUESTS||300), AUTH_RATE_LIMIT_MAX_REQUESTS:Number(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS||20),
 LOG_LEVEL:process.env.LOG_LEVEL||'info', LOG_FILE_PATH:process.env.LOG_FILE_PATH||'logs/app.log', SMTP_HOST:process.env.SMTP_HOST, SMTP_PORT:Number(process.env.SMTP_PORT||587), SMTP_USER:process.env.SMTP_USER, SMTP_PASS:process.env.SMTP_PASS, EMAIL_FROM:process.env.EMAIL_FROM||'', GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID||'',
 CLOUDINARY_CLOUD_NAME:process.env.CLOUDINARY_CLOUD_NAME||'', CLOUDINARY_API_KEY:process.env.CLOUDINARY_API_KEY||'', CLOUDINARY_API_SECRET:process.env.CLOUDINARY_API_SECRET||'', CLOUDINARY_FOLDER:process.env.CLOUDINARY_FOLDER||'apsacs',
};
const missing=['DATABASE_URL','JWT_SECRET','JWT_REFRESH_SECRET'].filter(k=>!process.env[k]);
if(missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
if(env.JWT_SECRET===env.JWT_REFRESH_SECRET) throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different');
if(env.NODE_ENV==='production'&&(env.JWT_SECRET.length<32||env.JWT_REFRESH_SECRET.length<32)) throw new Error('JWT secrets must be at least 32 characters in production');
