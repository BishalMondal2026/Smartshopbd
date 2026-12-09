import { apiService } from '@/services/api';
import { Product } from '@/contexts/CartContext';

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  order_count: number;
  total_spent: number;
}

export interface OrderItem {
  id: number;
  product_code: string;
  product_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number;
  total: number;
  shipping_cost: number;
  status: 'pending' | 'delivered' | 'payment_received';
  payment_method: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  item_count: number;
  items?: OrderItem[];
}

class ApiStore {
  private products: Product[] = [];
  private categories: Category[] = [];
  private orders: Order[] = [];
  private customers: Customer[] = [];
  private loading = false;
  private error: string | null = null;

  // Products
  async loadProducts() {
    try {
      this.loading = true;
      this.error = null;
      const data = await apiService.getProducts();
      this.products = data.map((product: any) => ({
        id: product.id.toString(),
        name: product.name,
        price: product.price,
        image: product.image_url,
        category: product.category_name || '',
        description: product.description,
        stock: product.stock,
        productCode: product.product_code,
      }));
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Failed to load products';
      console.error('Error loading products:', error);
    } finally {
      this.loading = false;
    }
  }

  async searchProducts(query: string): Promise<Product[]> {
    try {
      const data = await apiService.searchProducts(query);
      return data.map((product: any) => ({
        id: product.id.toString(),
        name: product.name,
        price: product.price,
        image: product.image_url,
        category: product.category_name || '',
        description: product.description,
        stock: product.stock,
        productCode: product.product_code,
      }));
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  async addProduct(productData: Omit<Product, 'id'>) {
    try {
      const category = await this.getCategoryByName(productData.category);
      const newProduct = await apiService.createProduct({
        name: productData.name,
        price: productData.price,
        image_url: productData.image,
        category_id: category?.id || null,
        description: productData.description,
        stock: productData.stock,
        product_code: productData.productCode,
      });

      await this.loadProducts();
      return newProduct;
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  }

  async updateProduct(id: string, productData: Partial<Product>) {
    try {
      const category = productData.category ? await this.getCategoryByName(productData.category) : null;
      await apiService.updateProduct(id, {
        name: productData.name,
        price: productData.price,
        image_url: productData.image,
        category_id: category?.id || null,
        description: productData.description,
        stock: productData.stock,
        product_code: productData.productCode,
      });

      await this.loadProducts();
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  }

  async deleteProduct(id: string) {
    try {
      await apiService.deleteProduct(id);
      await this.loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }

  getProducts(): Product[] {
    return this.products;
  }

  getProduct(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  // Categories
  async loadCategories() {
    try {
      this.loading = true;
      this.error = null;
      this.categories = await apiService.getCategories();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Failed to load categories';
      console.error('Error loading categories:', error);
    } finally {
      this.loading = false;
    }
  }

  async addCategory(categoryData: Omit<Category, 'id'>) {
    try {
      const newCategory = await apiService.createCategory(categoryData);
      await this.loadCategories();
      return newCategory;
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  }

  async updateCategory(id: number, categoryData: Partial<Category>) {
    try {
      await apiService.updateCategory(id.toString(), categoryData);
      await this.loadCategories();
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  async deleteCategory(id: number) {
    try {
      await apiService.deleteCategory(id.toString());
      await this.loadCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  getCategories(): string[] {
    return this.categories.map(c => c.name);
  }

  getCategoryObjects(): Category[] {
    return this.categories;
  }

  private async getCategoryByName(name: string): Promise<Category | null> {
    const category = this.categories.find(c => c.name === name);
    if (category) return category;
    
    // If not found in cache, try to load from API
    await this.loadCategories();
    return this.categories.find(c => c.name === name) || null;
  }

  // Orders
  async loadOrders() {
    try {
      this.loading = true;
      this.error = null;
      this.orders = await apiService.getOrders();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Failed to load orders';
      console.error('Error loading orders:', error);
    } finally {
      this.loading = false;
    }
  }

  async createOrder(orderData: {
    customer: any;
    items: any[];
    total: number;
    shippingCost: number;
    paymentMethod: string;
  }) {
    try {
      const newOrder = await apiService.createOrder(orderData);
      await this.loadOrders();
      return newOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async updateOrderStatus(id: number, status: Order['status']) {
    try {
      await apiService.updateOrderStatus(id.toString(), status);
      await this.loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  async deleteOrder(id: number) {
    try {
      await apiService.deleteOrder(id.toString());
      await this.loadOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  }

  getOrders(): Order[] {
    return this.orders;
  }

  getOrder(id: number): Order | undefined {
    return this.orders.find(o => o.id === id);
  }

  // Customers
  async loadCustomers() {
    try {
      this.loading = true;
      this.error = null;
      // Always fetch from the customers API (database)
      this.customers = await apiService.getCustomers();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Failed to load customers';
      console.error('Error loading customers:', error);
    } finally {
      this.loading = false;
    }
  }

  async addCustomer(customerData: Omit<Customer, 'id'>) {
    try {
      const newCustomer = await apiService.createCustomer(customerData);
      await this.loadCustomers();
      return newCustomer;
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  }

  async updateCustomer(id: number, customerData: Partial<Customer>) {
    try {
      await apiService.updateCustomer(id.toString(), customerData);
      await this.loadCustomers();
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  async deleteCustomer(id: number) {
    try {
      await apiService.deleteCustomer(id.toString());
      await this.loadCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  }

  getCustomers(): Customer[] {
    return this.customers;
  }

  // State
  isLoading(): boolean {
    return this.loading;
  }

  getError(): string | null {
    return this.error;
  }

  clearError() {
    this.error = null;
  }

  // Initialize data
  async initialize() {
    await Promise.all([
      this.loadProducts(),
      this.loadCategories(),
      this.loadOrders(),
      this.loadCustomers(),
    ]);
  }
}

export const apiStore = new ApiStore(); 