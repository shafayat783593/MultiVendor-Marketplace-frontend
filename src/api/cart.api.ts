import { apiFetch } from '../lib/apiClient';
import type { ApiResponse, Cart } from '../types/index';

/** GET /cart — current user's cart (requires auth). */
export async function getCart(): Promise<ApiResponse<Cart>> {
  return apiFetch<ApiResponse<Cart>>('/api/v1/cart', { query: {} });
}

/** POST /cart/items — add an item to the cart. */
export async function addToCart(
  productId: string,
  quantity = 1,
): Promise<ApiResponse<Cart>> {
  return apiFetch<ApiResponse<Cart>>('/api/v1/cart/items', {
    method: 'POST',
    body: { productId, quantity },
  });
}

/** PATCH /cart/items/:productId — update quantity. */
export async function updateCartItem(
  productId: string,
  quantity: number,
): Promise<ApiResponse<Cart>> {
  return apiFetch<ApiResponse<Cart>>(`/api/v1/cart/items/${productId}`, {
    method: 'PATCH',
    body: { quantity },
  });
}

/** DELETE /cart/items/:productId — remove an item. */
export async function removeCartItem(
  productId: string,
): Promise<ApiResponse<null>> {
  return apiFetch<ApiResponse<null>>(`/api/v1/cart/items/${productId}`, {
    method: 'DELETE',
    body: {},
  });
}

/** DELETE /cart — clear the cart. */
export async function clearCart(): Promise<ApiResponse<null>> {
  return apiFetch<ApiResponse<null>>('/api/v1/cart', {
    method: 'DELETE',
    body: {},
  });
}
