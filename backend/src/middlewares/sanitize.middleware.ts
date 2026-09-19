import { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../utils/constants.util';

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function hasUnsafeKey(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasUnsafeKey);
  return Object.entries(value as Record<string, unknown>).some(([key, child]) =>
    key.startsWith('$') || key.includes('.') || BLOCKED_KEYS.has(key) || hasUnsafeKey(child),
  );
}

export function rejectUnsafeObjectKeys(req: Request, res: Response, next: NextFunction): void {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.query) || hasUnsafeKey(req.params)) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: 'Request contains unsupported field names.' });
    return;
  }
  next();
}
