export type PaymentProvider = 'STRIPE' | 'MERCADOPAGO';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface Payment {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  amount: number;
  status: PaymentStatus;
  paymentIntentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentDTO {
  orderId: string;
  provider: PaymentProvider;
  amount: number;
  paymentIntentId?: string;
}
