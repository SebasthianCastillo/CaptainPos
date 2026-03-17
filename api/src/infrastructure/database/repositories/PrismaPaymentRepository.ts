import { Payment, CreatePaymentDTO, PaymentStatus } from '../../domain/entities';
import { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import prisma from '../database/client';

export class PrismaPaymentRepository implements PaymentRepository {
  async findById(id: string): Promise<Payment | null> {
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return null;
    return this.mapToEntity(payment);
  }

  async findByOrderId(orderId: string): Promise<Payment | null> {
    const payment = await prisma.payment.findUnique({ where: { orderId } });
    if (!payment) return null;
    return this.mapToEntity(payment);
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<Payment | null> {
    const payment = await prisma.payment.findFirst({ where: { paymentIntentId } });
    if (!payment) return null;
    return this.mapToEntity(payment);
  }

  async create(data: CreatePaymentDTO): Promise<Payment> {
    const payment = await prisma.payment.create({
      data: {
        orderId: data.orderId,
        provider: data.provider,
        amount: data.amount,
        status: 'PENDING',
        paymentIntentId: data.paymentIntentId,
      },
    });
    return this.mapToEntity(payment);
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<Payment> {
    const payment = await prisma.payment.update({
      where: { id },
      data: { status },
    });
    return this.mapToEntity(payment);
  }

  private mapToEntity(payment: any): Payment {
    return {
      id: payment.id,
      orderId: payment.orderId,
      provider: payment.provider,
      amount: Number(payment.amount),
      status: payment.status as PaymentStatus,
      paymentIntentId: payment.paymentIntentId,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    };
  }
}
