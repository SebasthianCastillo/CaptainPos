import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { PrismaUserRepository } from '../../infrastructure/database/repositories/PrismaUserRepository';

const router = Router();
const userRepository = new PrismaUserRepository();
const authController = new AuthController(userRepository);

router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));

export default router;
