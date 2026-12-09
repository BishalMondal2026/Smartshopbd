import { Product } from '@/contexts/CartContext';

// Expanded products data with more categories and details
export const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    price: 2999,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    category: 'Electronics',
    description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear sound quality. Perfect for music lovers and professionals.',
    stock: 50,
    productCode: 'EL001',
  },
  {
    id: '2',
    name: 'Smartphone Case',
    price: 599,
    image: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400',
    category: 'Accessories',
    description: 'Military-grade drop protection smartphone case with raised edges for screen and camera protection. Available in multiple colors.',
    stock: 100,
    productCode: 'AC001',
  },
  {
    id: '3',
    name: 'Cotton T-Shirt',
    price: 799,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    category: 'Clothing',
    description: 'Premium 100% organic cotton t-shirt with comfortable fit. Pre-shrunk fabric, tagless design for ultimate comfort.',
    stock: 75,
    productCode: 'CL001',
  },
  {
    id: '4',
    name: 'LED Desk Lamp',
    price: 1599,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
    category: 'Home & Garden',
    description: 'Modern adjustable LED desk lamp with touch control, USB charging port, and eye-care technology. 3 color modes and dimming.',
    stock: 30,
    productCode: 'HO001',
  },
  {
    id: '5',
    name: 'Gaming Mouse',
    price: 1299,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
    category: 'Electronics',
    description: 'High-precision gaming mouse with 16000 DPI sensor, customizable RGB lighting, and programmable buttons. Ergonomic design for extended gaming sessions.',
    stock: 40,
    productCode: 'EL002',
  },
  {
    id: '6',
    name: 'Stainless Steel Water Bottle',
    price: 399,
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
    category: 'Sports',
    description: 'Double-wall vacuum insulated water bottle keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and leak-proof design.',
    stock: 60,
    productCode: 'SP001',
  },
  {
    id: '7',
    name: 'Wireless Charger',
    price: 899,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    category: 'Electronics',
    description: 'Fast wireless charging pad compatible with all Qi-enabled devices. LED indicator and foreign object detection for safety.',
    stock: 45,
    productCode: 'EL003',
  },
  {
    id: '8',
    name: 'Leather Wallet',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    category: 'Accessories',
    description: 'Genuine leather bi-fold wallet with RFID blocking technology. Multiple card slots, bill compartment, and ID window.',
    stock: 35,
    productCode: 'AC002',
  },
  {
    id: '9',
    name: 'Running Shoes',
    price: 3499,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: 'Sports',
    description: 'Lightweight running shoes with advanced cushioning technology, breathable mesh upper, and durable outsole for all terrains.',
    stock: 25,
    productCode: 'SP002',
  },
  {
    id: '10',
    name: 'Coffee Mug Set',
    price: 1199,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?w=400',
    category: 'Home & Garden',
    description: 'Set of 4 ceramic coffee mugs with comfortable handles. Microwave and dishwasher safe. Perfect for daily use or gifts.',
    stock: 50,
    productCode: 'HO002',
  },
  {
    id: '11',
    name: 'Wireless Earbuds',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400',
    category: 'Electronics',
    description: 'True wireless earbuds with active noise cancellation, 6-hour battery life, and wireless charging case. IPX4 water resistant.',
    stock: 55,
    productCode: 'EL004',
  },
  {
    id: '12',
    name: 'Hoodie',
    price: 1599,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400',
    category: 'Clothing',
    description: 'Comfortable pullover hoodie made from soft cotton blend. Kangaroo pocket, adjustable drawstring hood, and ribbed cuffs.',
    stock: 40,
    productCode: 'CL002',
  },
];

// Categories with descriptions
export const categories = [
  { name: 'Electronics', description: 'Latest gadgets and electronic devices' },
  { name: 'Clothing', description: 'Fashion and apparel for all occasions' },
  { name: 'Home & Garden', description: 'Home decor and garden essentials' },
  { name: 'Sports', description: 'Sports equipment and fitness gear' },
  { name: 'Accessories', description: 'Fashion accessories and lifestyle items' },
];

export interface Category {
  name: string;
  description: string;
}

class ProductStore {
  private products: Product[] = [];
  private categories: Category[] = [];

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    const productsData = localStorage.getItem('products');
    const categoriesData = localStorage.getItem('categories');
    if (productsData) {
      this.products = JSON.parse(productsData);
    } else {
      this.products = sampleProducts;
      this.saveToLocalStorage();
    }
    if (categoriesData) {
      this.categories = JSON.parse(categoriesData);
    } else {
      // Initialize with categories from sample products
      const uniqueCategories = Array.from(new Set(this.products.map(p => p.category)));
      this.categories = uniqueCategories.map(name => ({ name, description: `${name} category` }));
      this.saveToLocalStorage();
    }
  }

  private saveToLocalStorage() {
    localStorage.setItem('products', JSON.stringify(this.products));
    localStorage.setItem('categories', JSON.stringify(this.categories));
  }

  getProducts(): Product[] {
    return this.products;
  }

  getProduct(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  addProduct(product: Product) {
    this.products.push(product);
    this.saveToLocalStorage();
  }

  updateProduct(id: string, updatedProduct: Partial<Product>) {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products[index] = { ...this.products[index], ...updatedProduct };
      this.saveToLocalStorage();
    }
  }

  deleteProduct(id: string) {
    this.products = this.products.filter(p => p.id !== id);
    this.saveToLocalStorage();
  }

  getCategories(): string[] {
    return this.categories.map(c => c.name);
  }

  getCategoryObjects(): Category[] {
    return this.categories;
  }

  addCategory(category: Category) {
    this.categories.push(category);
    this.saveToLocalStorage();
  }

  updateCategory(name: string, updated: Partial<Category>) {
    const idx = this.categories.findIndex(c => c.name === name);
    if (idx !== -1) {
      this.categories[idx] = { ...this.categories[idx], ...updated };
      this.saveToLocalStorage();
    }
  }

  deleteCategory(name: string) {
    this.categories = this.categories.filter(c => c.name !== name);
    // Optionally, update products with this category
    this.products = this.products.map(p => p.category === name ? { ...p, category: '' } : p);
    this.saveToLocalStorage();
  }

  getProductsByCategory(category: string): Product[] {
    return this.products.filter(p => p.category === category);
  }

  searchProducts(query: string): Product[] {
    const lowercaseQuery = query.toLowerCase();
    return this.products.filter(p =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.description.toLowerCase().includes(lowercaseQuery) ||
      p.category.toLowerCase().includes(lowercaseQuery)
    );
  }
}

export const productStore = new ProductStore();
