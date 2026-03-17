import { Payment, CreatePaymentDTO, PaymentStatus } from '../../domain/entities';
import { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import { OrderRepository } from '../../domain/repositories/OrderRepository';
import { EventBus } from '../../domain/events/EventBus';
import { OrderPaidEvent } from '../../domain/events/OrderEvents';

export class CreatePaymentUseCase {
  constructor(private paymentRepository: PaymentRepository) {}

  async execute(data: CreatePaymentDTO): Promise<Payment> {
    return this.paymentRepository.create(data);
  }
}

export class ProcessPaymentWebhookUseCase {
  constructor(
    private paymentRepository: PaymentRepository,
    private orderRepository: OrderRepository,
    private eventBus: EventBus
  ) {}

  async execute(
    provider: string,
    paymentIntentId: string,
    status: string,
    amount: number
  ): Promise<Payment | null> {
    const existingPayment = await this.paymentRepository.findByPaymentIntentId(paymentIntentId);
    if (existingPayment) {
      return existingPayment;
    }

    const order = await this.orderRepository.findById(existingPayment?.orderId || '');
    if (!order) {
      throw new Error('Order not found');
    }

    let paymentStatus: PaymentStatus = 'PENDING';
    if (status === 'succeeded' || status === 'approved') {
      paymentStatus = 'COMPLETED';
    } else if (status === 'failed' || status === 'rejected') {
      paymentStatus = 'FAILED';
    }

    const payment = await this.paymentRepository.create({
      orderId: order.id,
      provider: provider as 'STRIPE' | 'MERCADOPAGO',
      amount,
      paymentIntentId,
    });

    await this.paymentRepository.updateStatus(payment.id, paymentStatus);

    if (paymentStatus === 'COMPLETED') {
      await this.orderRepository.updateStatus(order.id, 'PAID');

      await this.eventBus.publish({
        eventType: 'ORDER_PAID',
        occurredOn: new Date(),
        payload: {
          orderId: order.id,
          paymentIntentId,
          amount,
        },
      } as OrderPaidEvent);
    }

    return payment;
  }
}

export class GetPaymentByOrderUseCase {
  constructor(private paymentRepository: PaymentRepository) {}

  async execute(orderId: string): Promise<Payment | null> {
    return this.paymentRepository.findByOrderId(orderId);
  }
}
