import { Order, OrderItem, CreateOrderDTO, OrderStatus } from '../entities/Order';

export interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  findAll(): Promise<Order[]>;
  findByStatus(status: OrderStatus): Promise<Order[]>;
  create(data: CreateOrderDTO): Promise<Order>;
  updateStatus(id: string, status: OrderStatus): Promise<Order>;
  delete(id: string): Promise<void>;
}

export interface OrderItemRepository {
  findByOrderId(orderId: string): Promise<OrderItem[]>;
  create(orderId: string, items: CreateOrderDTO['items']): Promise<OrderItem[]>;
}
