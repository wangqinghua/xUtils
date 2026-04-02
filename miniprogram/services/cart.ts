import { request } from './http';
import type { CartItem } from '../types/dto';

export interface CartResponse {
  items: CartItem[];
}

export function getCart(): Promise<CartResponse> {
  return request({ url: '/api/cart' });
}

export function updateCartItem(cartItemId: string, qty: number): Promise<CartResponse> {
  return request({ url: `/api/cart/${cartItemId}`, method: 'PUT', data: { qty } });
}

export function removeCartItem(cartItemId: string): Promise<CartResponse> {
  return request({ url: `/api/cart/${cartItemId}`, method: 'DELETE' });
}

export function setCartItemChecked(cartItemId: string, checked: boolean): Promise<CartResponse> {
  return request({ url: `/api/cart/${cartItemId}/checked`, method: 'PUT', data: { checked } });
}
