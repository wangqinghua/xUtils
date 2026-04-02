import { request } from './http';
import type { Order } from '../types/dto';
import type { OrderSource } from '../types/enums';

export interface PreviewOrderRequest {
  source: OrderSource;
  items: Array<{ product_id: string; sku_id: string; qty: number }>;
  address_id: string;
}

export interface PreviewOrderResponse {
  items: Order['items'];
  total_amount_fen: number;
  freight_fen: number;
  payable_amount_fen: number;
  warnings: string[];
}

export interface CreateOrderRequest {
  source: OrderSource;
  items: Array<{ product_id: string; sku_id: string; qty: number }>;
  address_id: string;
  remark: string | null;
}

export function previewOrder(data: PreviewOrderRequest): Promise<PreviewOrderResponse> {
  return request({ url: '/api/orders/preview', method: 'POST', data });
}

export function createOrder(data: CreateOrderRequest): Promise<{ order: Order }> {
  return request({ url: '/api/orders', method: 'POST', data });
}

export function getOrderDetail(orderId: string): Promise<{ order: Order }> {
  return request({ url: `/api/orders/${orderId}` });
}

export function cancelOrder(orderId: string, reason: string | null): Promise<void> {
  return request({ url: `/api/orders/${orderId}/cancel`, method: 'POST', data: { reason } });
}

export function listOrders(status?: string): Promise<{ list: Order[] }> {
  const url = status ? `/api/orders?status=${status}` : '/api/orders';
  return request({ url });
}
