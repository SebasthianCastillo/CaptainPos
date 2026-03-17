import { PaymentProvider } from '../../../domain/entities';

export interface PaymentPreferenceResult {
  preferenceId: string;
  initPoint: string;
}

export class MercadoPagoPaymentService {
  private mercadopago: any;

  constructor() {
    const mercadopago = require('mercadopago');
    mercadopago.configure({
      access_token: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    });
    this.mercadopago = mercadopago;
  }

  async createPaymentPreference(
    amount: number,
    description: string,
    externalReference: string
  ): Promise<PaymentPreferenceResult> {
    const preference = await this.mercadopago.preferences.create({
      items: [
        {
          title: description,
          unit_price: amount,
          quantity: 1,
        },
      ],
      external_reference: externalReference,
      payment_methods: {
        excluded_payment_methods: [],
        excluded_payment_types: [],
        installments: 1,
      },
    });

    return {
      preferenceId: preference.body.id,
      initPoint: preference.body.init_point || '',
    };
  }

  async processWebhook(payload: any): Promise<{ status: string; paymentId: string }> {
    const paymentId = payload.data?.id;
    if (!paymentId) {
      throw new Error('No payment ID in webhook');
    }

    const payment = await this.mercadopago.payment.get(paymentId);
    
    return {
      status: payment.body.status,
      paymentId: payment.body.id.toString(),
    };
  }

  getProvider(): PaymentProvider {
    return 'MERCADOPAGO';
  }
}
