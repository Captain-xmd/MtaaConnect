export type Language = 'en' | 'sw';
export type DeliveryMode = 'seller_managed' | 'platform_managed';
export type OrderStatus =
  | 'pending_payment' | 'paid' | 'accepted' | 'processing'
  | 'ready_for_dispatch' | 'out_for_delivery' | 'delivered'
  | 'payment_failed' | 'cancelled' | 'rejected'
  | 'refund_pending' | 'refunded' | 'delivery_failed';

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
