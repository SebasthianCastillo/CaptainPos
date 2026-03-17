import { Request, Response } from 'express';
import { CreateUserUseCase, LoginUseCase } from '../../application/use-cases/AuthUseCases';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class AuthController {
  private createUserUseCase: CreateUserUseCase;
  private loginUseCase: LoginUseCase;

  constructor(userRepository: UserRepository) {
    this.createUserUseCase = new CreateUserUseCase(userRepository);
    this.loginUseCase = new LoginUseCase(userRepository);
  }

  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, role } = req.body;
      
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const user = await this.createUserUseCase.execute({ email, password, role });
      
      res.status(201).json({
        id: user.id,
        email: user.email,
        role: user.role,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const result = await this.loginUseCase.execute(email, password);
      
      res.json({
        token: result.token,
        user: {
          id: result.user.id,
          email: result.user.email,
          role: result.user.role,
        },
      });
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  }
}
