import { request } from './http';
import type { Address } from '../types/dto';

export interface ListAddressesResponse {
  list: Address[];
}

export function listAddresses(): Promise<ListAddressesResponse> {
  return request({ url: '/api/addresses' });
}

export function createAddress(data: Omit<Address, 'address_id' | 'is_default'>): Promise<{ address: Address }> {
  return request({ url: '/api/addresses', method: 'POST', data });
}
