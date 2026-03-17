import { Request, Response } from 'express';
import { StripePaymentService } from '../../infrastructure/payments/StripePaymentService';
import { MercadoPagoPaymentService } from '../../infrastructure/payments/MercadoPagoPaymentService';
import { ProcessPaymentWebhookUseCase } from '../../application/use-cases/PaymentUseCases';
import { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import { OrderRepository } from '../../domain/repositories/OrderRepository';
import { EventBus } from '../../domain/events/EventBus';

export class PaymentController {
  private stripeService: StripePaymentService;
  private mercadoPagoService: MercadoPagoPaymentService;
  private processPaymentWebhookUseCase: ProcessPaymentWebhookUseCase;

  constructor(
    paymentRepository: PaymentRepository,
    orderRepository: OrderRepository,
    eventBus: EventBus
  ) {
    this.stripeService = new StripePaymentService();
    this.mercadoPagoService = new MercadoPagoPaymentService();
    this.processPaymentWebhookUseCase = new ProcessPaymentWebhookUseCase(
      paymentRepository,
      orderRepository,
      eventBus
    );
  }

  async createStripePaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      const { amount, currency } = req.body;

      if (!amount) {
        res.status(400).json({ error: 'amount is required' });
        return;
      }

      const result = await this.stripeService.createPaymentIntent(amount, currency);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async createMercadoPagoPreference(req: Request, res: Response): Promise<void> {
    try {
      const { amount, description, externalReference } = req.body;

      if (!amount || !description) {
        res.status(400).json({ error: 'amount and description are required' });
        return;
      }

      const result = await this.mercadoPagoService.createPaymentPreference(
        amount,
        description,
        externalReference || ''
      );
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async handleStripeWebhook(req: Request, res: Response): Promise<void> {
    try {
      const signature = req.headers['stripe-signature'] as string;
      
      let event;
      try {
        event = await this.stripeService.verifyWebhookSignature(
          JSON.stringify(req.body),
          signature
        );
      } catch (err) {
        res.status(400).send('Webhook signature verification failed');
        return;
      }

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        await this.processPaymentWebhookUseCase.execute(
          'STRIPE',
          paymentIntent.id,
          'succeeded',
          paymentIntent.amount / 100
        );
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async handleMercadoPagoWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { type, data } = req.body;

      if (type === 'payment') {
        const result = await this.mercadoPagoService.processWebhook(req.body);
        await this.processPaymentWebhookUseCase.execute(
          'MERCADOPAGO',
          result.paymentId,
          result.status,
          0
        );
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('MercadoPago webhook error:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
