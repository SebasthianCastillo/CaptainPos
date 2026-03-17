import { KitchenPrintService, PrintJob } from '../printer/KitchenPrintService';
import { OrderCreatedEvent } from '../../../domain/events/OrderEvents';

export class PrintQueue {
  private printService: KitchenPrintService;
  private queue: PrintJob[] = [];
  private processing: boolean = false;

  constructor() {
    this.printService = new KitchenPrintService();
  }

  async enqueue(event: OrderCreatedEvent): Promise<void> {
    const job: PrintJob = {
      orderId: event.payload.orderId,
      items: event.payload.items as any,
      customerEmail: event.payload.customerEmail,
      total: event.payload.total,
      timestamp: event.occurredOn,
    };

    this.queue.push(job);
    console.log(`Print job enqueued for order ${job.orderId}. Queue size: ${this.queue.length}`);

    if (!this.processing) {
      this.processQueue();
    }
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) continue;

      try {
        await this.printService.printTicket(job);
        console.log(`Print job completed for order ${job.orderId}`);
      } catch (error) {
        console.error(`Print job failed for order ${job.orderId}:`, error);
        this.queue.unshift(job);
        break;
      }
    }

    this.processing = false;

    if (this.queue.length > 0) {
      setTimeout(() => this.processQueue(), 5000);
    }
  }

  getQueueSize(): number {
    return this.queue.length;
  }
}
