/* eslint-disable no-console */
export const logger = {
  info: (message: string, payload?: unknown) => {
    console.log(`[INFO] ${message}`, payload ?? '');
  },
  error: (message: string, payload?: unknown) => {
    console.error(`[ERROR] ${message}`, payload ?? '');
  },
  warn: (message: string, payload?: unknown) => {
    console.warn(`[WARN] ${message}`, payload ?? '');
  }
};
