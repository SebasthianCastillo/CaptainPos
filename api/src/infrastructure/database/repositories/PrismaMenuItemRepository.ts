import { MenuItem, CreateMenuItemDTO, UpdateMenuItemDTO } from '../../domain/entities';
import { MenuItemRepository } from '../../domain/repositories/MenuItemRepository';
import prisma from '../database/client';

export class PrismaMenuItemRepository implements MenuItemRepository {
  async findAll(): Promise<MenuItem[]> {
    const items = await prisma.menuItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return items.map(this.mapToEntity);
  }

  async findById(id: string): Promise<MenuItem | null> {
    const item = await prisma.menuItem.findUnique({ where: { id } });
    if (!item) return null;
    return this.mapToEntity(item);
  }

  async findAvailable(): Promise<MenuItem[]> {
    const items = await prisma.menuItem.findMany({
      where: { available: true },
      orderBy: { createdAt: 'desc' },
    });
    return items.map(this.mapToEntity);
  }

  async create(data: CreateMenuItemDTO): Promise<MenuItem> {
    const item = await prisma.menuItem.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        available: data.available ?? true,
      },
    });
    return this.mapToEntity(item);
  }

  async update(id: string, data: UpdateMenuItemDTO): Promise<MenuItem> {
    const item = await prisma.menuItem.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        available: data.available,
      },
    });
    return this.mapToEntity(item);
  }

  async delete(id: string): Promise<void> {
    await prisma.menuItem.delete({ where: { id } });
  }

  private mapToEntity(item: any): MenuItem {
    return {
      id: item.id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      available: item.available,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
