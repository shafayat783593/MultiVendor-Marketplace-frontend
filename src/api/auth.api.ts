import { apiFetch } from '../lib/apiClient';
import type { ApiResponse, LoginRequest, RegisterRequest, User } from '../types/index';

interface AuthEnvelope {
  user?: User;
  accessToken?: string;
}

/** POST /auth/login — sets HttpOnly cookies server-side. */
export async function login(req: LoginRequest): Promise<ApiResponse<AuthEnvelope>> {
  return apiFetch<ApiResponse<AuthEnvelope>>('/api/v1/auth/login', {
    method: 'POST',
    body: req,
  });
}

/** POST /auth/register — sets HttpOnly cookies server-side. */
export async function register(req: RegisterRequest): Promise<ApiResponse<AuthEnvelope>> {
  return apiFetch<ApiResponse<AuthEnvelope>>('/api/v1/auth/register', {
    method: 'POST',
    body: req,
  });
}

/** POST /auth/logout — clears HttpOnly cookies. */
export async function logout(): Promise<ApiResponse<null>> {
  return apiFetch<ApiResponse<null>>('/api/v1/auth/logout', {
    method: 'POST',
    body: {},
  });
}

/** GET /auth/me — current authenticated user (requires cookies). */
export async function getMe(): Promise<ApiResponse<User>> {
  return apiFetch<ApiResponse<User>>('/api/v1/auth/me', { query: {} });
}
