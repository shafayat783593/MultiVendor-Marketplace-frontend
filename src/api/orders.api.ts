import { apiFetch } from '../lib/apiClient';
import type { ApiResponse, Order } from '../types/index';

/** GET /orders — list orders (customers see only their own). */
export async function getOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<ApiResponse<Order[]>> {
  return apiFetch<ApiResponse<Order[]>>('/api/v1/orders', { query: params ?? {} });
}

/** GET /orders/:id — single order (ownership enforced). */
export async function getOrder(id: string): Promise<ApiResponse<Order>> {
  return apiFetch<ApiResponse<Order>>(`/api/v1/orders/${id}`, { query: {} });
}

/** POST /orders — create an order from the cart (requires CUSTOMER role). */
export async function createOrder(body: {
  paymentMethod: 'COD' | 'ONLINE_GATEWAY';
  shippingAddress: string;
}): Promise<ApiResponse<Order>> {
  return apiFetch<ApiResponse<Order>>('/api/v1/orders', {
    method: 'POST',
    body,
  });
}

/** POST /orders/:id/cancel — cancel a pending order. */
export async function cancelOrder(id: string): Promise<ApiResponse<Order>> {
  return apiFetch<ApiResponse<Order>>(`/api/v1/orders/${id}/cancel`, {
    method: 'POST',
    body: {},
  });
}
