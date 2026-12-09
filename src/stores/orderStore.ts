import { Product } from '@/contexts/CartContext';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface OrderItem {
  productCode: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  shippingCost: number;
  status: 'pending' | 'delivered' | 'payment_received';
  paymentMethod: string;
  createdAt: string;
}

class OrderStore {
  private orders: Order[] = [];
  private customers: Customer[] = [];

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    const ordersData = localStorage.getItem('orders');
    const customersData = localStorage.getItem('customers');
    
    if (ordersData) {
      this.orders = JSON.parse(ordersData);
    }
    
    if (customersData) {
      this.customers = JSON.parse(customersData);
    }
  }

  private saveToLocalStorage() {
    localStorage.setItem('orders', JSON.stringify(this.orders));
    localStorage.setItem('customers', JSON.stringify(this.customers));
  }

  // Customer methods
  addCustomer(customerData: Omit<Customer, 'id'>): Customer {
    const customer: Customer = {
      ...customerData,
      id: Date.now().toString(),
    };
    this.customers.push(customer);
    this.saveToLocalStorage();
    return customer;
  }

  getCustomer(id: string): Customer | undefined {
    return this.customers.find(c => c.id === id);
  }

  getCustomerByEmail(email: string): Customer | undefined {
    return this.customers.find(c => c.email === email);
  }

  getAllCustomers(): Customer[] {
    return this.customers;
  }

  // Order methods
  createOrder(orderData: {
    customerId: string;
    items: OrderItem[];
    total: number;
    shippingCost: number;
    paymentMethod: string;
  }): Order {
    const order: Order = {
      id: Date.now().toString(),
      orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...orderData,
    };
    this.orders.push(order);
    this.saveToLocalStorage();
    return order;
  }

  getOrder(id: string): Order | undefined {
    return this.orders.find(o => o.id === id);
  }

  getOrderByNumber(orderNumber: string): Order | undefined {
    return this.orders.find(o => o.orderNumber === orderNumber);
  }

  getAllOrders(): Order[] {
    return this.orders;
  }

  getCustomerOrders(customerId: string): Order[] {
    return this.orders.filter(o => o.customerId === customerId);
  }

  updateOrderStatus(orderId: string, status: Order['status']): Order | null {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return null;

    order.status = status;
    this.saveToLocalStorage();
    return order;
  }

  removeOrder(orderId: string): boolean {
    const index = this.orders.findIndex(o => o.id === orderId);
    if (index === -1) return false;

    this.orders.splice(index, 1);
    this.saveToLocalStorage();
    return true;
  }

  removeCustomerAndOrders(customerId: string) {
    this.customers = this.customers.filter(c => c.id !== customerId);
    this.orders = this.orders.filter(o => o.customerId !== customerId);
    this.saveToLocalStorage();
  }
}

export const orderStore = new OrderStore(); 