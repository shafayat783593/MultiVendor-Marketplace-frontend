export interface Env {
  NODE_ENV: string;
  PORT: string;
  API_VERSION: string;
  API_PREFIX: string;
  NEXT_PUBLIC_API_URL: string;
  NEXT_PUBLIC_STORE_NAME: string;
  NEXT_PUBLIC_ACCENT_COLOR: string;
  COOKIE_DOMAIN: string;
  FRONTEND_URL: string;
}

function getEnv(): Env {
  return {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    PORT: process.env.PORT ?? '4000',
    API_VERSION: process.env.API_VERSION ?? 'v1',
    API_PREFIX: process.env.API_PREFIX ?? '/api',
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL ??
      (typeof window === 'undefined' ? '/api/v1' : ''),
    NEXT_PUBLIC_STORE_NAME: process.env.NEXT_PUBLIC_STORE_NAME ?? 'ZappMart Electronics',
    NEXT_PUBLIC_ACCENT_COLOR: process.env.NEXT_PUBLIC_ACCENT_COLOR ?? '#2563EB',
    COOKIE_DOMAIN: process.env.COOKIE_DOMAIN ?? 'localhost',
    FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  };
}

export const env = getEnv();
