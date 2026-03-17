export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  available: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMenuItemDTO {
  name: string;
  description?: string;
  price: number;
  available?: boolean;
}

export interface UpdateMenuItemDTO {
  name?: string;
  description?: string;
  price?: number;
  available?: boolean;
}
