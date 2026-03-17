import { Router } from 'express';
import { MenuController } from '../controllers/MenuController';
import { PrismaMenuItemRepository } from '../../infrastructure/database/repositories/PrismaMenuItemRepository';
import { authMiddleware } from '../middlewares/AuthMiddleware';
import { roleMiddleware } from '../middlewares/RoleMiddleware';

const router = Router();
const menuItemRepository = new PrismaMenuItemRepository();
const menuController = new MenuController(menuItemRepository);

router.get('/', (req, res) => menuController.getMenu(req, res));

router.post(
  '/',
  authMiddleware,
  roleMiddleware('ADMIN'),
  (req, res) => menuController.createMenuItem(req, res)
);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('ADMIN'),
  (req, res) => menuController.updateMenuItem(req, res)
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware('ADMIN'),
  (req, res) => menuController.deleteMenuItem(req, res)
);

export default router;
