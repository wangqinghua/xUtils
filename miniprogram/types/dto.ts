import type { OrderStatus } from './enums';

export interface Address {
  address_id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default: boolean;
}

export interface OrderItem {
  product_id: string;
  sku_id: string;
  name: string;
  sku_name: string;
  qty: number;
  price_fen: number;
  image_url?: string;
  checked?: boolean;
}

export interface CartItem extends OrderItem {
  cart_item_id: string;
  checked: boolean;
}

export interface Logistics {
  company: string | null;
  tracking_no: string | null;
  trace: Array<{ time: string; desc: string }>;
}

export interface Order {
  order_id: string;
  order_no: string;
  status: OrderStatus;
  items: OrderItem[];
  receiver: Address;
  total_amount_fen: number;
  freight_fen: number;
  payable_amount_fen: number;
  remark: string | null;
  logistics: Logistics | null;
  created_at: string;
  updated_at: string;
}

export interface AfterSale {
  after_sale_id: string;
  order_id: string;
  status: string;
  reason: string;
  description: string | null;
  images: string[] | null;
  created_at: string;
}
