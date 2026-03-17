import { Order, OrderItem, CreateOrderDTO, OrderStatus } from '../../domain/entities';
import { OrderRepository, OrderItemRepository } from '../../domain/repositories/OrderRepository';
import prisma from '../database/client';

export class PrismaOrderRepository implements OrderRepository {
  async findById(id: string): Promise<Order | null> {
    const order = await prisma.order.findUnique({ 
      where: { id },
      include: { orderItems: true },
    });
    if (!order) return null;
    return this.mapToEntity(order);
  }

  async findAll(): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      include: { orderItems: true },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(this.mapToEntity);
  }

  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      where: { status },
      include: { orderItems: true },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(this.mapToEntity);
  }

  async create(data: CreateOrderDTO): Promise<Order> {
    const total = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order = await prisma.order.create({
      data: {
        customerEmail: data.customerEmail,
        total,
        status: 'PAID',
        paymentIntentId: data.paymentIntentId,
      },
    });

    const orderItems = await prisma.orderItem.createMany({
      data: data.items.map(item => ({
        orderId: order.id,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
      })),
    });

    return this.mapToEntity({ ...order, orderItems: [] } as any);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { orderItems: true },
    });
    return this.mapToEntity(order);
  }

  async delete(id: string): Promise<void> {
    await prisma.order.delete({ where: { id } });
  }

  private mapToEntity(order: any): Order {
    return {
      id: order.id,
      customerEmail: order.customerEmail,
      total: Number(order.total),
      status: order.status as OrderStatus,
      paymentIntentId: order.paymentIntentId,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}

export class PrismaOrderItemRepository implements OrderItemRepository {
  async findByOrderId(orderId: string): Promise<OrderItem[]> {
    const items = await prisma.orderItem.findMany({
      where: { orderId },
      include: { menuItem: true },
    });
    return items.map(this.mapToEntity);
  }

  async create(orderId: string, items: CreateOrderDTO['items']): Promise<OrderItem[]> {
    const createdItems = await prisma.orderItem.createMany({
      data: items.map(item => ({
        orderId,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
      })),
    });

    const orderItems = await prisma.orderItem.findMany({
      where: { orderId },
      include: { menuItem: true },
    });

    return orderItems.map(this.mapToEntity);
  }

  private mapToEntity(item: any): OrderItem {
    return {
      id: item.id,
      orderId: item.orderId,
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      price: Number(item.price),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
