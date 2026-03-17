import { Cart, CartItem, CreateCartItemDTO } from '../entities/Cart';

export interface CartRepository {
  findByUserId(userId: string): Promise<Cart | null>;
  findById(id: string): Promise<Cart | null>;
  create(userId: string): Promise<Cart>;
  clear(cartId: string): Promise<void>;
}

export interface CartItemRepository {
  findByCartId(cartId: string): Promise<CartItem[]>;
  findById(id: string): Promise<CartItem | null>;
  addItem(cartId: string, data: CreateCartItemDTO): Promise<CartItem>;
  updateQuantity(id: string, quantity: number): Promise<CartItem>;
  removeItem(id: string): Promise<void>;
}
