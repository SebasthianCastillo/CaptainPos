import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../services/api';

export interface User {
  id: string;
  email: string;
  role: 'CLIENT' | 'ADMIN';
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  available: boolean;
}

export interface CartItem {
  id: string;
  menuItemId: string;
  quantity: number;
  price: number;
  menuItem?: MenuItem;
}

export interface Order {
  id: string;
  customerEmail: string;
  total: number;
  status: string;
  paymentIntentId: string | null;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
}

interface MenuState {
  items: MenuItem[];
  isLoading: boolean;
  fetchMenu: () => Promise<void>;
}

interface CartState {
  items: CartItem[];
  total: number;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (menuItemId: string, quantity: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  createOrder: (customerEmail: string, paymentIntentId?: string) => Promise<Order>;
  fetchOrder: (orderId: string) => Promise<void>;
  fetchAdminOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,

  login: async (email, password) => {
    const data = await apiService.login(email, password);
    await AsyncStorage.setItem('authToken', data.token);
    set({ user: data.user, token: data.token });
  },

  register: async (email, password, role = 'CLIENT') => {
    const data = await apiService.register(email, password, role);
    await AsyncStorage.setItem('authToken', data.token);
    set({ user: data.user, token: data.token });
  },

  logout: async () => {
    await AsyncStorage.removeItem('authToken');
    set({ user: null, token: null });
  },

  loadFromStorage: async () => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      set({ token, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },
}));

export const useMenuStore = create<MenuState>((set) => ({
  items: [],
  isLoading: false,

  fetchMenu: async () => {
    set({ isLoading: true });
    try {
      const items = await apiService.getMenu();
      set({ items, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { cart, items } = await apiService.getCart();
      const total = items.reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0);
      set({ items, total, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  addItem: async (menuItemId, quantity) => {
    await apiService.addToCart(menuItemId, quantity);
    await get().fetchCart();
  },

  updateQuantity: async (itemId, quantity) => {
    await apiService.updateCartItemQuantity(itemId, quantity);
    await get().fetchCart();
  },

  removeItem: async (itemId) => {
    await apiService.removeCartItem(itemId);
    await get().fetchCart();
  },

  clearCart: async () => {
    await apiService.clearCart();
    set({ items: [], total: 0 });
  },
}));

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,

  createOrder: async (customerEmail, paymentIntentId) => {
    set({ isLoading: true });
    try {
      const order = await apiService.createOrder(customerEmail, paymentIntentId);
      set({ currentOrder: order, isLoading: false });
      return order;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchOrder: async (orderId) => {
    set({ isLoading: true });
    try {
      const order = await apiService.getOrder(orderId);
      set({ currentOrder: order, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchAdminOrders: async () => {
    set({ isLoading: true });
    try {
      const orders = await apiService.getAdminOrders();
      set({ orders, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  updateOrderStatus: async (orderId, status) => {
    await apiService.updateOrderStatus(orderId, status);
    await get().fetchAdminOrders();
  },
}));
