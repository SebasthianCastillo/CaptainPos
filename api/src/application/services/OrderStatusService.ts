import { OrderStatus, ORDER_STATUS_TRANSITIONS } from '../../domain/entities';

export class OrderStatusService {
  validateStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus): boolean {
    const allowedTransitions = ORDER_STATUS_TRANSITIONS[currentStatus];
    return allowedTransitions.includes(newStatus);
  }

  getAllowedTransitions(currentStatus: OrderStatus): OrderStatus[] {
    return ORDER_STATUS_TRANSITIONS[currentStatus];
  }

  canTransitionToCancelled(currentStatus: OrderStatus): boolean {
    return currentStatus !== 'DELIVERED' && currentStatus !== 'CANCELLED';
  }

  isFinalStatus(status: OrderStatus): boolean {
    return status === 'DELIVERED' || status === 'CANCELLED';
  }
}
