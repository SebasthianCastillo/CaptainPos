import { MenuItem, CreateMenuItemDTO, UpdateMenuItemDTO } from '../../domain/entities';
import { MenuItemRepository } from '../../domain/repositories/MenuItemRepository';

export class GetMenuUseCase {
  constructor(private menuItemRepository: MenuItemRepository) {}

  async execute(includeUnavailable = false): Promise<MenuItem[]> {
    if (includeUnavailable) {
      return this.menuItemRepository.findAll();
    }
    return this.menuItemRepository.findAvailable();
  }
}

export class GetMenuItemByIdUseCase {
  constructor(private menuItemRepository: MenuItemRepository) {}

  async execute(id: string): Promise<MenuItem | null> {
    return this.menuItemRepository.findById(id);
  }
}

export class CreateMenuItemUseCase {
  constructor(private menuItemRepository: MenuItemRepository) {}

  async execute(data: CreateMenuItemDTO): Promise<MenuItem> {
    return this.menuItemRepository.create(data);
  }
}

export class UpdateMenuItemUseCase {
  constructor(private menuItemRepository: MenuItemRepository) {}

  async execute(id: string, data: UpdateMenuItemDTO): Promise<MenuItem> {
    const existing = await this.menuItemRepository.findById(id);
    if (!existing) {
      throw new Error('Menu item not found');
    }
    return this.menuItemRepository.update(id, data);
  }
}

export class DeleteMenuItemUseCase {
  constructor(private menuItemRepository: MenuItemRepository) {}

  async execute(id: string): Promise<void> {
    const existing = await this.menuItemRepository.findById(id);
    if (!existing) {
      throw new Error('Menu item not found');
    }
    return this.menuItemRepository.delete(id);
  }
}
