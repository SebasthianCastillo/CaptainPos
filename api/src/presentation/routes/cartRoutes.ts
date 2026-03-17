import { Router } from 'express';
import { CartController } from '../controllers/CartController';
import { PrismaCartRepository, PrismaCartItemRepository } from '../../infrastructure/database/repositories/PrismaCartRepository';
import { PrismaMenuItemRepository } from '../../infrastructure/database/repositories/PrismaMenuItemRepository';
import { authMiddleware } from '../middlewares/AuthMiddleware';

const router = Router();

const cartRepository = new PrismaCartRepository();
const cartItemRepository = new PrismaCartItemRepository();
const menuItemRepository = new PrismaMenuItemRepository();

const cartController = new CartController(
  cartRepository,
  cartItemRepository,
  menuItemRepository
);

router.get('/', authMiddleware, (req, res) => cartController.getCart(req, res));
router.post('/items', authMiddleware, (req, res) => cartController.addItem(req, res));
router.put('/items/:itemId/quantity', authMiddleware, (req, res) => cartController.updateQuantity(req, res));
router.delete('/items/:itemId', authMiddleware, (req, res) => cartController.removeItem(req, res));
router.delete('/', authMiddleware, (req, res) => cartController.clearCart(req, res));

export default router;
