export type OrderStatus =
  | 'pending_pay'
  | 'paid'
  | 'shipped'
  | 'completed'
  | 'canceled'
  | 'refunding'
  | 'refunded';

export type OrderSource = 'cart' | 'direct_buy';

export type AfterSaleStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'completed';
