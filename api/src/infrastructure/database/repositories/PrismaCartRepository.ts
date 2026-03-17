import { Cart, CartItem, CreateCartItemDTO } from '../../domain/entities';
import { CartRepository, CartItemRepository } from '../../domain/repositories/CartRepository';
import prisma from '../database/client';

export class PrismaCartRepository implements CartRepository {
  async findByUserId(userId: string): Promise<Cart | null> {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) return null;
    return this.mapToEntity(cart);
  }

  async findById(id: string): Promise<Cart | null> {
    const cart = await prisma.cart.findUnique({ where: { id } });
    if (!cart) return null;
    return this.mapToEntity(cart);
  }

  async create(userId: string): Promise<Cart> {
    const cart = await prisma.cart.create({
      data: { userId },
    });
    return this.mapToEntity(cart);
  }

  async clear(cartId: string): Promise<void> {
    await prisma.cartItem.deleteMany({ where: { cartId } });
  }

  private mapToEntity(cart: any): Cart {
    return {
      id: cart.id,
      userId: cart.userId,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }
}

export class PrismaCartItemRepository implements CartItemRepository {
  async findByCartId(cartId: string): Promise<CartItem[]> {
    const items = await prisma.cartItem.findMany({
      where: { cartId },
      include: { menuItem: true },
    });
    return items.map(this.mapToEntity);
  }

  async findById(id: string): Promise<CartItem | null> {
    const item = await prisma.cartItem.findUnique({ 
      where: { id },
      include: { menuItem: true },
    });
    if (!item) return null;
    return this.mapToEntity(item);
  }

  async addItem(cartId: string, data: CreateCartItemDTO): Promise<CartItem> {
    const menuItem = await prisma.menuItem.findUnique({ where: { id: data.menuItemId } });
    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    const item = await prisma.cartItem.create({
      data: {
        cartId,
        menuItemId: data.menuItemId,
        quantity: data.quantity,
        price: menuItem.price,
      },
      include: { menuItem: true },
    });
    return this.mapToEntity(item);
  }

  async updateQuantity(id: string, quantity: number): Promise<CartItem> {
    const item = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
      include: { menuItem: true },
    });
    return this.mapToEntity(item);
  }

  async removeItem(id: string): Promise<void> {
    await prisma.cartItem.delete({ where: { id } });
  }

  private mapToEntity(item: any): CartItem {
    return {
      id: item.id,
      cartId: item.cartId,
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      price: Number(item.price),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
