import { apiFetch } from '../lib/apiClient';
import type {
  ApiResponse,
  PaymentMethod,
  PaymentStatus,
} from '../types/index';

interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amountBdt: number;
  provider?: string | null;
  providerReference?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /payments/order/:orderId — payments for an order (ownership enforced). */
export async function getPaymentsByOrder(
  orderId: string,
): Promise<ApiResponse<Payment[]>> {
  return apiFetch<ApiResponse<Payment[]>>(`/api/v1/payments/order/${orderId}`, {
    query: {},
  });
}

/** POST /payments — create a payment record. */
export async function createPayment(body: {
  orderId: string;
  method: PaymentMethod;
  amountBdt: number;
  provider?: string;
  providerReference?: string;
  idempotencyKey?: string;
}): Promise<ApiResponse<Payment>> {
  return apiFetch<ApiResponse<Payment>>('/api/v1/payments', {
    method: 'POST',
    body,
  });
}
