import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';
import { PrismaPaymentRepository } from '../../infrastructure/database/repositories/PrismaPaymentRepository';
import { PrismaOrderRepository } from '../../infrastructure/database/repositories/PrismaOrderRepository';
import { InMemoryEventBus } from '../../domain/events/EventBus';

const router = Router();

const paymentRepository = new PrismaPaymentRepository();
const orderRepository = new PrismaOrderRepository();
const eventBus = new InMemoryEventBus();

const paymentController = new PaymentController(
  paymentRepository,
  orderRepository,
  eventBus
);

router.post('/create-intent', (req, res) => paymentController.createStripePaymentIntent(req, res));
router.post('/create-preference', (req, res) => paymentController.createMercadoPagoPreference(req, res));
router.post('/webhook/stripe', (req, res) => paymentController.handleStripeWebhook(req, res));
router.post('/webhook/mercadopago', (req, res) => paymentController.handleMercadoPagoWebhook(req, res));

export default router;
