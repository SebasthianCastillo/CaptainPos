import { Request, Response } from 'express';
import { 
  GetMenuUseCase, 
  CreateMenuItemUseCase, 
  UpdateMenuItemUseCase, 
  DeleteMenuItemUseCase 
} from '../../application/use-cases/MenuUseCases';
import { MenuItemRepository } from '../../domain/repositories/MenuItemRepository';

export class MenuController {
  private getMenuUseCase: GetMenuUseCase;
  private createMenuItemUseCase: CreateMenuItemUseCase;
  private updateMenuItemUseCase: UpdateMenuItemUseCase;
  private deleteMenuItemUseCase: DeleteMenuItemUseCase;

  constructor(menuItemRepository: MenuItemRepository) {
    this.getMenuUseCase = new GetMenuUseCase(menuItemRepository);
    this.createMenuItemUseCase = new CreateMenuItemUseCase(menuItemRepository);
    this.updateMenuItemUseCase = new UpdateMenuItemUseCase(menuItemRepository);
    this.deleteMenuItemUseCase = new DeleteMenuItemUseCase(menuItemRepository);
  }

  async getMenu(req: Request, res: Response): Promise<void> {
    try {
      const includeUnavailable = req.query.includeUnavailable === 'true';
      const menu = await this.getMenuUseCase.execute(includeUnavailable);
      res.json(menu);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async createMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, price, available } = req.body;
      
      if (!name || !price) {
        res.status(400).json({ error: 'Name and price are required' });
        return;
      }

      const item = await this.createMenuItemUseCase.execute({
        name,
        description,
        price,
        available,
      });

      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description, price, available } = req.body;

      const item = await this.updateMenuItemUseCase.execute(id, {
        name,
        description,
        price,
        available,
      });

      res.json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async deleteMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.deleteMenuItemUseCase.execute(id);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
