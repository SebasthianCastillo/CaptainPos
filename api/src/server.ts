import 'dotenv/config';
import express, { Application } from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';

import connectDatabase from './infrastructure/database/client';
import { WebSocketGateway } from './infrastructure/websocket/WebSocketGateway';
import { InMemoryEventBus } from './domain/events/EventBus';
import { PrintQueue } from './infrastructure/queue/PrintQueue';

import authRoutes from './presentation/routes/authRoutes';
import menuRoutes from './presentation/routes/menuRoutes';
import cartRoutes from './presentation/routes/cartRoutes';
import orderRoutes from './presentation/routes/orderRoutes';
import paymentRoutes from './presentation/routes/paymentRoutes';

const app: Application = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

const eventBus = new InMemoryEventBus();
const webSocketGateway = new WebSocketGateway(httpServer);
const printQueue = new PrintQueue();

eventBus.subscribe('ORDER_CREATED', async (event) => {
  printQueue.enqueue(event as any);
});

eventBus.subscribe('ORDER_STATUS_UPDATED', async (event) => {
  webSocketGateway.emitOrderStatusUpdate(event as any);
});

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/auth', authRoutes);
app.use('/menu', menuRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/payments', paymentRoutes);

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

const startServer = async () => {
  try {
    await connectDatabase();

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`WebSocket server ready`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { app, httpServer, eventBus };
