import { Cart, CartItem, CreateCartItemDTO } from '../../domain/entities';
import { CartRepository, CartItemRepository } from '../../domain/repositories/CartRepository';
import { MenuItemRepository } from '../../domain/repositories/MenuItemRepository';

export class GetCartUseCase {
  constructor(
    private cartRepository: CartRepository,
    private cartItemRepository: CartItemRepository
  ) {}

  async execute(userId: string): Promise<{ cart: Cart | null; items: CartItem[] }> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart) {
      return { cart: null, items: [] };
    }
    const items = await this.cartItemRepository.findByCartId(cart.id);
    return { cart, items };
  }
}

export class AddToCartUseCase {
  constructor(
    private cartRepository: CartRepository,
    private cartItemRepository: CartItemRepository,
    private menuItemRepository: MenuItemRepository
  ) {}

  async execute(userId: string, data: CreateCartItemDTO): Promise<CartItem> {
    let cart = await this.cartRepository.findByUserId(userId);
    
    if (!cart) {
      cart = await this.cartRepository.create(userId);
    }

    const menuItem = await this.menuItemRepository.findById(data.menuItemId);
    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    if (!menuItem.available) {
      throw new Error('Menu item is not available');
    }

    const existingItem = await this.cartItemRepository.findByCartId(cart.id);
    const existing = existingItem.find(item => item.menuItemId === data.menuItemId);

    if (existing) {
      return this.cartItemRepository.updateQuantity(existing.id, existing.quantity + data.quantity);
    }

    return this.cartItemRepository.addItem(cart.id, {
      menuItemId: data.menuItemId,
      quantity: data.quantity,
    });
  }
}

export class UpdateCartItemQuantityUseCase {
  constructor(private cartItemRepository: CartItemRepository) {}

  async execute(itemId: string, quantity: number): Promise<CartItem> {
    if (quantity <= 0) {
      await this.cartItemRepository.removeItem(itemId);
      throw new Error('Item removed from cart');
    }
    return this.cartItemRepository.updateQuantity(itemId, quantity);
  }
}

export class RemoveFromCartUseCase {
  constructor(private cartItemRepository: CartItemRepository) {}

  async execute(itemId: string): Promise<void> {
    return this.cartItemRepository.removeItem(itemId);
  }
}

export class ClearCartUseCase {
  constructor(private cartRepository: CartRepository) {}

  async execute(userId: string): Promise<void> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (cart) {
      await this.cartRepository.clear(cart.id);
    }
  }
}
