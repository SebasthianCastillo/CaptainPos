import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          AsyncStorage.removeItem('authToken');
        }
        return Promise.reject(error);
      }
    );
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async register(email: string, password: string, role: string = 'CLIENT') {
    const response = await this.client.post('/auth/register', { email, password, role });
    return response.data;
  }

  async getMenu() {
    const response = await this.client.get('/menu');
    return response.data;
  }

  async getCart() {
    const response = await this.client.get('/cart');
    return response.data;
  }

  async addToCart(menuItemId: string, quantity: number) {
    const response = await this.client.post('/cart/items', { menuItemId, quantity });
    return response.data;
  }

  async updateCartItemQuantity(itemId: string, quantity: number) {
    const response = await this.client.put(`/cart/items/${itemId}/quantity`, { quantity });
    return response.data;
  }

  async removeCartItem(itemId: string) {
    const response = await this.client.delete(`/cart/items/${itemId}`);
    return response.data;
  }

  async clearCart() {
    const response = await this.client.delete('/cart');
    return response.data;
  }

  async createOrder(customerEmail: string, paymentIntentId?: string) {
    const response = await this.client.post('/orders', { customerEmail, paymentIntentId });
    return response.data;
  }

  async getOrder(orderId: string) {
    const response = await this.client.get(`/orders/${orderId}`);
    return response.data;
  }

  async getAdminOrders() {
    const response = await this.client.get('/orders/admin/orders');
    return response.data;
  }

  async updateOrderStatus(orderId: string, status: string) {
    const response = await this.client.patch(`/orders/${orderId}/action`, { status });
    return response.data;
  }

  async createPaymentIntent(amount: number) {
    const response = await this.client.post('/payments/create-intent', { amount });
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
