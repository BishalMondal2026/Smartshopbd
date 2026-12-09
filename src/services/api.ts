const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://smart-shop-bd.bishalmondal.online/backend/api';

class ApiService {
  private baseURL: string;
  private token: string | null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('adminToken');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    // Ensure no trailing slash in endpoint
    const cleanEndpoint = endpoint.replace(/\/+$|^\/+/, '');
    const url = `${this.baseURL}/${cleanEndpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async login(username: string, password: string) {
    const response = await this.request('auth', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    this.token = response.token;
    localStorage.setItem('adminToken', response.token);
    localStorage.setItem('adminUser', JSON.stringify(response.user));
    return response;
  }

  async getCurrentUser() {
    return await this.request('auth/me');
  }

  logout() {
    this.token = null;
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
  }

  // Products
  async getProducts() {
    return await this.request('products');
  }

  async getProduct(id: string) {
    return await this.request(`products/${id}`);
  }

  async searchProducts(query: string) {
    const products = await this.getProducts();
    return products.filter((product: any) => 
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  async createProduct(productData: any) {
    return await this.request('products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id: string, productData: any) {
    return await this.request(`products?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: string) {
    return await this.request(`products/${id}`, {
      method: 'DELETE',
    });
  }

  // Categories
  async getCategories() {
    return await this.request('categories');
  }

  async getCategory(id: string) {
    return await this.request(`categories/${id}`);
  }

  async createCategory(categoryData: any) {
    return await this.request('categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateCategory(id: string, categoryData: any) {
    return await this.request(`categories?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteCategory(id: string) {
    return await this.request(`categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Orders
  async getOrders() {
    return await this.request('orders');
  }

  async getOrder(id: string) {
    return await this.request(`orders/${id}`);
  }

  async createOrder(orderData: any) {
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const formattedCustomer = {
      first_name: orderData.customer.firstName,
      last_name: orderData.customer.lastName,
      email: orderData.customer.email,
      phone: orderData.customer.phone,
      address: orderData.customer.address,
      city: orderData.customer.city,
      postal_code: orderData.customer.postalCode
    };
    const formattedItems = orderData.items.map((item: any) => ({
      product_code: item.productCode,
      product_name: item.productName,
      quantity: item.quantity,
      price: item.price
    }));
    const formattedOrderData = {
      order_number: orderNumber,
      customer: formattedCustomer,
      items: formattedItems,
      total: orderData.total,
      shipping_cost: orderData.shippingCost,
      payment_method: orderData.paymentMethod
    };
    const response = await this.request('orders', {
      method: 'POST',
      body: JSON.stringify(formattedOrderData),
    });
    return response;
  }

  async updateOrderStatus(id: string, status: string) {
    return await this.request(`orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteOrder(id: string) {
    return await this.request(`orders/${id}`, {
      method: 'DELETE',
    });
  }

  // Customers
  async getCustomers() {
    return await this.request('customers');
  }

  async getCustomer(id: string) {
    return await this.request(`customers?id=${id}`);
  }

  async createCustomer(customerData: any) {
    return await this.request('customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  async updateCustomer(id: string, customerData: any) {
    return await this.request(`customers?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  }

  async deleteCustomer(id: string) {
    return await this.request(`customers?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    return await this.request('health');
  }
}

export const apiService = new ApiService(); 