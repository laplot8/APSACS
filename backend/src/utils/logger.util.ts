import winston from 'winston';
import path from 'path';
import { env } from '../config/environment';

const logDir = path.dirname(env.LOG_FILE_PATH);

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'refreshtoken',
  'accesstoken',
  'resettoken',
  'authorization',
  'cookie',
  'jwt_secret',
  'jwt_refresh_secret',
  'cloudinary_api_secret',
  'database_url',
  'smtp_pass',
  'securityanswer',
]);

export function redactSensitiveData(obj: any, depth = 0): any {
  if (depth > 6 || !obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => redactSensitiveData(item, depth + 1));
  const redacted: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    if (
      SENSITIVE_KEYS.has(lowerKey) ||
      lowerKey.includes('password') ||
      lowerKey.includes('secret') ||
      lowerKey.includes('token')
    ) {
      redacted[key] = '[REDACTED]';
    } else if (
      typeof val === 'string' &&
      (val.startsWith('Bearer ') || val.includes('postgresql://') || val.includes('postgres:'))
    ) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = redactSensitiveData(val, depth + 1);
    }
  }
  return redacted;
}

const redactFormat = winston.format((info) => {
  return redactSensitiveData(info) as winston.Logform.TransformableInfo;
});

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: winston.format.combine(
    redactFormat(),
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss',
    }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'aps-backend' },
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: env.LOG_FILE_PATH,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

if (env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        redactFormat(),
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

export default logger;