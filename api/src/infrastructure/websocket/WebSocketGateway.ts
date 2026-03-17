import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { OrderStatusUpdatedEvent } from '../../../domain/events/OrderEvents';

export class WebSocketGateway {
  private io: SocketIOServer;
  private connectedClients: Map<string, Socket> = new Map();

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on('join-admin', () => {
        socket.join('admin-room');
        console.log(`Client ${socket.id} joined admin room`);
      });

      socket.on('join-order', (orderId: string) => {
        socket.join(`order-${orderId}`);
        this.connectedClients.set(orderId, socket);
        console.log(`Client ${socket.id} joined order ${orderId}`);
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.connectedClients.forEach((client, orderId) => {
          if (client.id === socket.id) {
            this.connectedClients.delete(orderId);
          }
        });
      });
    });
  }

  emitOrderStatusUpdate(event: OrderStatusUpdatedEvent): void {
    const { orderId, newStatus } = event.payload;

    this.io.to('admin-room').emit('order-updated', {
      orderId,
      status: newStatus,
      timestamp: event.occurredOn,
    });

    this.io.to(`order-${orderId}`).emit('order-status-changed', {
      orderId,
      status: newStatus,
      timestamp: event.occurredOn,
    });
  }

  emitNewOrder(orderId: string, data: any): void {
    this.io.to('admin-room').emit('new-order', {
      orderId,
      ...data,
      timestamp: new Date(),
    });
  }

  emitToClient(orderId: string, event: string, data: any): void {
    const client = this.connectedClients.get(orderId);
    if (client) {
      client.emit(event, data);
    }
  }
}
