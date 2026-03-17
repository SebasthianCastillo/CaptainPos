import { MenuItem, CreateMenuItemDTO, UpdateMenuItemDTO } from '../entities/MenuItem';

export interface MenuItemRepository {
  findAll(): Promise<MenuItem[]>;
  findById(id: string): Promise<MenuItem | null>;
  findAvailable(): Promise<MenuItem[]>;
  create(data: CreateMenuItemDTO): Promise<MenuItem>;
  update(id: string, data: UpdateMenuItemDTO): Promise<MenuItem>;
  delete(id: string): Promise<void>;
}
