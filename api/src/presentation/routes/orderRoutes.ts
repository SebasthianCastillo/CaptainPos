import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { PrismaOrderRepository, PrismaOrderItemRepository } from '../../infrastructure/database/repositories/PrismaOrderRepository';
import { PrismaCartRepository, PrismaCartItemRepository } from '../../infrastructure/database/repositories/PrismaCartRepository';
import { PrismaPaymentRepository } from '../../infrastructure/database/repositories/PrismaPaymentRepository';
import { authMiddleware } from '../middlewares/AuthMiddleware';
import { roleMiddleware } from '../middlewares/RoleMiddleware';
import { InMemoryEventBus } from '../../domain/events/EventBus';

const router = Router();

const orderRepository = new PrismaOrderRepository();
const orderItemRepository = new PrismaOrderItemRepository();
const cartRepository = new PrismaCartRepository();
const cartItemRepository = new PrismaCartItemRepository();
const paymentRepository = new PrismaPaymentRepository();
const eventBus = new InMemoryEventBus();

const orderController = new OrderController(
  orderRepository,
  orderItemRepository,
  cartRepository,
  cartItemRepository,
  paymentRepository,
  eventBus
);

router.get('/:id', authMiddleware, (req, res) => orderController.getOrder(req, res));
router.post('/', authMiddleware, (req, res) => orderController.createOrder(req, res));

router.patch(
  '/:id/action',
  authMiddleware,
  roleMiddleware('ADMIN'),
  (req, res) => orderController.updateOrderStatus(req, res)
);

router.get(
  '/admin/orders',
  authMiddleware,
  roleMiddleware('ADMIN'),
  (req, res) => orderController.getAllOrders(req, res)
);

export default router;
