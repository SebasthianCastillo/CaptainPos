import { 
  Order, 
  OrderItem, 
  CreateOrderDTO, 
  OrderStatus, 
  ORDER_STATUS_TRANSITIONS 
} from '../../domain/entities';
import { OrderRepository, OrderItemRepository } from '../../domain/repositories/OrderRepository';
import { CartRepository, CartItemRepository } from '../../domain/repositories/CartRepository';
import { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import { EventBus } from '../../domain/events/EventBus';
import { OrderCreatedEvent, OrderPaidEvent, OrderStatusUpdatedEvent } from '../../domain/events/OrderEvents';

export class CreateOrderUseCase {
  constructor(
    private orderRepository: OrderRepository,
    private orderItemRepository: OrderItemRepository,
    private cartRepository: CartRepository,
    private cartItemRepository: CartItemRepository,
    private paymentRepository: PaymentRepository,
    private eventBus: EventBus
  ) {}

  async execute(userId: string, customerEmail: string, paymentIntentId?: string): Promise<Order> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const cartItems = await this.cartItemRepository.findByCartId(cart.id);
    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order = await this.orderRepository.create({
      customerEmail,
      items: cartItems.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
      })),
      paymentIntentId,
    });

    await this.orderItemRepository.create(order.id, order.items || []);
    await this.cartRepository.clear(cart.id);

    await this.eventBus.publish({
      eventType: 'ORDER_CREATED',
      occurredOn: new Date(),
      payload: {
        orderId: order.id,
        customerEmail: order.customerEmail,
        total: order.total,
        items: cartItems.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    } as OrderCreatedEvent);

    return order;
  }
}

export class GetOrderUseCase {
  constructor(private orderRepository: OrderRepository) {}

  async execute(orderId: string): Promise<Order | null> {
    return this.orderRepository.findById(orderId);
  }
}

export class GetAllOrdersUseCase {
  constructor(private orderRepository: OrderRepository) {}

  async execute(): Promise<Order[]> {
    return this.orderRepository.findAll();
  }
}

export class GetOrdersByStatusUseCase {
  constructor(private orderRepository: OrderRepository) {}

  async execute(status: OrderStatus): Promise<Order[]> {
    return this.orderRepository.findByStatus(status);
  }
}

export class UpdateOrderStatusUseCase {
  constructor(
    private orderRepository: OrderRepository,
    private eventBus: EventBus
  ) {}

  async execute(orderId: string, newStatus: OrderStatus): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const currentStatus = order.status;
    const allowedTransitions = ORDER_STATUS_TRANSITIONS[currentStatus];

    if (!allowedTransitions.includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    const updatedOrder = await this.orderRepository.updateStatus(orderId, newStatus);

    await this.eventBus.publish({
      eventType: 'ORDER_STATUS_UPDATED',
      occurredOn: new Date(),
      payload: {
        orderId: order.id,
        previousStatus: currentStatus,
        newStatus,
      },
    } as OrderStatusUpdatedEvent);

    return updatedOrder;
  }
}
