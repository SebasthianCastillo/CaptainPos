import * as net from 'net';
import { Order, OrderItem } from '../../../domain/entities';

export interface PrintJob {
  orderId: string;
  items: OrderItem[];
  customerEmail: string;
  total: number;
  timestamp: Date;
}

export class TCPPrinterClient {
  private host: string;
  private port: number;
  private maxRetries: number;

  constructor(
    host: string = process.env.PRINTER_HOST || '192.168.1.100',
    port: number = parseInt(process.env.PRINTER_PORT || '9100'),
    maxRetries: number = 3
  ) {
    this.host = host;
    this.port = port;
    this.maxRetries = maxRetries;
  }

  async send(data: Buffer): Promise<boolean> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.connectAndSend(data);
        return true;
      } catch (error) {
        lastError = error as Error;
        console.error(`Print attempt ${attempt} failed:`, error);
        await this.delay(1000 * attempt);
      }
    }

    throw new Error(`Failed to print after ${this.maxRetries} attempts: ${lastError?.message}`);
  }

  private connectAndSend(data: Buffer): Promise<void> {
    return new Promise((resolve, reject) => {
      const client = new net.Socket();

      client.connect(this.port, this.host, () => {
        client.write(data, (error) => {
          if (error) {
            client.destroy();
            reject(error);
          } else {
            client.end();
            resolve();
          }
        });
      });

      client.on('error', (error) => {
        client.destroy();
        reject(error);
      });

      client.setTimeout(5000, () => {
        client.destroy();
        reject(new Error('Connection timeout'));
      });
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export class KitchenPrintService {
  private printerClient: TCPPrinterClient;

  constructor() {
    this.printerClient = new TCPPrinterClient();
  }

  async printTicket(job: PrintJob): Promise<void> {
    const ticket = this.generateTicket(job);
    await this.printerClient.send(ticket);
  }

  private generateTicket(job: PrintJob): Buffer {
    const lines: string[] = [];
    
    lines.push(this.centerAlign('=== COMANDA DE COCINA ==='));
    lines.push('');
    lines.push(`Pedido #: ${job.orderId.substring(0, 8).toUpperCase()}`);
    lines.push(`Fecha: ${job.timestamp.toLocaleString()}`);
    lines.push(`Cliente: ${job.customerEmail}`);
    lines.push(this.lineBreak());
    lines.push('Items:');
    
    job.items.forEach((item, index) => {
      lines.push(`${index + 1}. x${item.quantity} - Item #${item.menuItemId}`);
      lines.push(`   $${item.price.toFixed(2)} c/u`);
    });

    lines.push(this.lineBreak());
    lines.push(`TOTAL: $${job.total.toFixed(2)}`);
    lines.push('');
    lines.push(this.centerAlign('=============================='));

    return this.convertToEscPos(lines);
  }

  private centerAlign(text: string): string {
    const padding = Math.floor((42 - text.length) / 2);
    return ' '.repeat(Math.max(0, padding)) + text;
  }

  private lineBreak(): string {
    return '-'.repeat(42);
  }

  private convertToEscPos(lines: string[]): Buffer {
    const commands: number[] = [];
    
    commands.push(0x1B, 0x40);
    commands.push(0x1B, 0x61, 0x01);

    lines.forEach(line => {
      const lineBytes = Buffer.from(line + '\n', 'utf8');
      commands.push(...lineBytes);
    });

    commands.push(0x1D, 0x56, 0x00);

    return Buffer.from(commands);
  }
}
