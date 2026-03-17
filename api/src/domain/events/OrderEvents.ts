import { OrderStatus } from '../entities/Order';

export interface DomainEvent {
  eventType: string;
  occurredOn: Date;
  payload: unknown;
}

export interface OrderCreatedEvent extends DomainEvent {
  eventType: 'ORDER_CREATED';
  payload: {
    orderId: string;
    customerEmail: string;
    total: number;
    items: {
      menuItemId: string;
      quantity: number;
      price: number;
    }[];
  };
}

export interface OrderPaidEvent extends DomainEvent {
  eventType: 'ORDER_PAID';
  payload: {
    orderId: string;
    paymentIntentId: string;
    amount: number;
  };
}

export interface OrderStatusUpdatedEvent extends DomainEvent {
  eventType: 'ORDER_STATUS_UPDATED';
  payload: {
    orderId: string;
    previousStatus: OrderStatus;
    newStatus: OrderStatus;
  };
}

export type OrderEvent = OrderCreatedEvent | OrderPaidEvent | OrderStatusUpdatedEvent;
