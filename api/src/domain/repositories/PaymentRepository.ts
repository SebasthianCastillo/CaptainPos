import { Payment, CreatePaymentDTO, PaymentStatus } from '../entities/Payment';

export interface PaymentRepository {
  findById(id: string): Promise<Payment | null>;
  findByOrderId(orderId: string): Promise<Payment | null>;
  findByPaymentIntentId(paymentIntentId: string): Promise<Payment | null>;
  create(data: CreatePaymentDTO): Promise<Payment>;
  updateStatus(id: string, status: PaymentStatus): Promise<Payment>;
}
