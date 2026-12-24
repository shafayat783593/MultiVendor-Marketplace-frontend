import type { UserRole } from '../types/index';

/**
 * Role guard helpers.
 *
 * Pure logic used by the React guard components in `src/components/auth/` and
 * by the dashboard shell to decide which navigation set to render. Keeping this
 * file framework-free makes the rules easy to unit-test and reuse.
 */

/** All roles the marketplace recognizes. */
export const ALL_ROLES: UserRole[] = ['CUSTOMER', 'VENDOR', 'ADMIN', 'SUPER_ADMIN'];

/** Roles that may access the vendor dashboard. */
export const VENDOR_ROLES: UserRole[] = ['VENDOR'];

/** Roles that may access the admin dashboard (super admin is a superset). */
export const ADMIN_ROLES: UserRole[] = ['ADMIN', 'SUPER_ADMIN'];

/** Roles that may access the customer dashboard. */
export const CUSTOMER_ROLES: UserRole[] = ['CUSTOMER'];

/** Route each role is sent to after a successful login. */
export const ROLE_HOME: Record<UserRole, string> = {
  CUSTOMER: '/customer',
  VENDOR: '/vendor',
  ADMIN: '/admin',
  SUPER_ADMIN: '/admin',
};

/** Home route for a role, defaulting to the public storefront. */
export function dashboardForRole(role?: string | null): string {
  switch (role) {
    case 'VENDOR':
      return '/vendor';
    case 'ADMIN':
    case 'SUPER_ADMIN':
      return '/admin';
    case 'CUSTOMER':
      return '/customer';
    default:
      return '/';
  }
}

/** True when `userRole` is allowed to visit routes restricted to `allowed`. */
export function hasRole(userRole: string | null | undefined, allowed: UserRole[]): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole as UserRole);
}

/** True when `userRole` may enter the admin area. */
export function isAdmin(userRole: string | null | undefined): boolean {
  return hasRole(userRole, ADMIN_ROLES);
}

/** True when `userRole` may enter the vendor area. */
export function isVendor(userRole: string | null | undefined): boolean {
  return hasRole(userRole, VENDOR_ROLES);
}

/** Auth-only paths: a logged-in user visiting these is bounced to their home. */
const AUTH_PATHS = ['/login', '/register'];

/** True for `/login` and `/register`. */
export function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** True when the user should be redirected away from auth pages (already logged in). */
export function shouldBounceFromAuth(role: string | null | undefined): boolean {
  return !!role;
}
