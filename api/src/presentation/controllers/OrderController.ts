import { Response } from 'express';
import { AuthRequest } from '../middlewares/AuthMiddleware';
import { 
  CreateOrderUseCase, 
  GetOrderUseCase, 
  GetAllOrdersUseCase,
  UpdateOrderStatusUseCase 
} from '../../application/use-cases/OrderUseCases';
import { OrderRepository, OrderItemRepository } from '../../domain/repositories/OrderRepository';
import { CartRepository, CartItemRepository } from '../../domain/repositories/CartRepository';
import { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import { EventBus } from '../../domain/events/EventBus';

export class OrderController {
  private createOrderUseCase: CreateOrderUseCase;
  private getOrderUseCase: GetOrderUseCase;
  private getAllOrdersUseCase: GetAllOrdersUseCase;
  private updateOrderStatusUseCase: UpdateOrderStatusUseCase;

  constructor(
    orderRepository: OrderRepository,
    orderItemRepository: OrderItemRepository,
    cartRepository: CartRepository,
    cartItemRepository: CartItemRepository,
    paymentRepository: PaymentRepository,
    eventBus: EventBus
  ) {
    this.createOrderUseCase = new CreateOrderUseCase(
      orderRepository,
      orderItemRepository,
      cartRepository,
      cartItemRepository,
      paymentRepository,
      eventBus
    );
    this.getOrderUseCase = new GetOrderUseCase(orderRepository);
    this.getAllOrdersUseCase = new GetAllOrdersUseCase(orderRepository);
    this.updateOrderStatusUseCase = new UpdateOrderStatusUseCase(orderRepository, eventBus);
  }

  async createOrder(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { customerEmail, paymentIntentId } = req.body;

      if (!customerEmail) {
        res.status(400).json({ error: 'customerEmail is required' });
        return;
      }

      const order = await this.createOrderUseCase.execute(userId, customerEmail, paymentIntentId);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getOrder(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const order = await this.getOrderUseCase.execute(id);

      if (!order) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAllOrders(req: AuthRequest, res: Response): Promise<void> {
    try {
      const orders = await this.getAllOrdersUseCase.execute();
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateOrderStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        res.status(400).json({ error: 'status is required' });
        return;
      }

      const order = await this.updateOrderStatusUseCase.execute(id, status);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
