import type { Request, Response } from 'express';
import { createApp, ensureDbHydrated, flushPendingKvSave } from '../server';

let cachedAppPromise: ReturnType<typeof createApp> | null = null;

export default async function handler(req: Request, res: Response) {
  if (!cachedAppPromise) {
    cachedAppPromise = createApp();
  }
  const app = await cachedAppPromise;
  await ensureDbHydrated(true);

  await new Promise<void>((resolve) => {
    res.on('finish', () => {
      void flushPendingKvSave().finally(resolve);
    });
    res.on('close', () => {
      void flushPendingKvSave().finally(resolve);
    });
    app(req, res);
  });
}
