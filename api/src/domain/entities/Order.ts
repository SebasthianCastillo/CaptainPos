export type OrderStatus = 'PAID' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PAID: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export interface Order {
  id: string;
  customerEmail: string;
  total: number;
  status: OrderStatus;
  paymentIntentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderDTO {
  customerEmail: string;
  items: {
    menuItemId: string;
    quantity: number;
    price: number;
  }[];
  paymentIntentId?: string;
}

export interface UpdateOrderStatusDTO {
  status: OrderStatus;
}
