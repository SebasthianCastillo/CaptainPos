import { Response } from 'express';
import { AuthRequest } from '../middlewares/AuthMiddleware';
import { 
  GetCartUseCase, 
  AddToCartUseCase, 
  UpdateCartItemQuantityUseCase, 
  RemoveFromCartUseCase,
  ClearCartUseCase 
} from '../../application/use-cases/CartUseCases';
import { CartRepository, CartItemRepository } from '../../domain/repositories/CartRepository';
import { MenuItemRepository } from '../../domain/repositories/MenuItemRepository';

export class CartController {
  private getCartUseCase: GetCartUseCase;
  private addToCartUseCase: AddToCartUseCase;
  private updateCartItemQuantityUseCase: UpdateCartItemQuantityUseCase;
  private removeFromCartUseCase: RemoveFromCartUseCase;
  private clearCartUseCase: ClearCartUseCase;

  constructor(
    cartRepository: CartRepository,
    cartItemRepository: CartItemRepository,
    menuItemRepository: MenuItemRepository
  ) {
    this.getCartUseCase = new GetCartUseCase(cartRepository, cartItemRepository);
    this.addToCartUseCase = new AddToCartUseCase(cartRepository, cartItemRepository, menuItemRepository);
    this.updateCartItemQuantityUseCase = new UpdateCartItemQuantityUseCase(cartItemRepository);
    this.removeFromCartUseCase = new RemoveFromCartUseCase(cartItemRepository);
    this.clearCartUseCase = new ClearCartUseCase(cartRepository);
  }

  async getCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const result = await this.getCartUseCase.execute(userId);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async addItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { menuItemId, quantity } = req.body;

      if (!menuItemId || !quantity) {
        res.status(400).json({ error: 'menuItemId and quantity are required' });
        return;
      }

      const item = await this.addToCartUseCase.execute(userId, { menuItemId, quantity });
      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateQuantity(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { itemId } = req.params;
      const { quantity } = req.body;

      if (quantity === undefined) {
        res.status(400).json({ error: 'quantity is required' });
        return;
      }

      const item = await this.updateCartItemQuantityUseCase.execute(itemId, quantity);
      res.json(item);
    } catch (error: any) {
      if (error.message === 'Item removed from cart') {
        res.status(200).json({ message: 'Item removed from cart' });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  }

  async removeItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { itemId } = req.params;
      await this.removeFromCartUseCase.execute(itemId);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async clearCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      await this.clearCartUseCase.execute(userId);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
