import { Response } from 'express';

export const ok = <T>(res: Response, data: T, message?: string) =>
  res.status(200).json({ success: true, ...(message ? { message } : {}), data });

export const created = <T>(res: Response, data: T, message?: string) =>
  res.status(201).json({ success: true, ...(message ? { message } : {}), data });
