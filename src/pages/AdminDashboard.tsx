import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Header from '@/components/Header';
import { apiStore, Category, Order, Customer } from '@/stores/apiStore';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/contexts/CartContext';
import { Plus, Edit, Trash2, Package, Users, ShoppingCart, DollarSign, Tag, MoreHorizontal, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Button as UiButton,
  Button as UiButtonPrimitive,
} from '@/components/ui/button';
import {
  Card as UiCard,
  CardDescription,
  CardHeader as UiCardHeader,
  CardTitle as UiCardTitle,
} from '@/components/ui/card';
import {
  Table as UiTable,
  TableBody as UiTableBody,
  TableCell as UiTableCell,
  TableHead as UiTableHead,
  TableHeader as UiTableHeader,
  TableRow as UiTableRow,
} from '@/components/ui/table';

const AdminDashboard = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddProductDialogOpen, setIsAddProductDialogOpen] = useState(false);
  const [isEditProductDialogOpen, setIsEditProductDialogOpen] = useState(false);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [isEditCategoryDialogOpen, setIsEditCategoryDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [productFormData, setProductFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    stock: '',
    image: '',
    productCode: ''
  });
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    description: '',
  });
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'customers' | 'categories'>('products');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [productSort, setProductSort] = useState<{ field: string; direction: 'asc' | 'desc' }>({ field: 'name', direction: 'asc' });
  const [isLoading, setIsLoading] = useState(false);
  const [isAddCustomerDialogOpen, setIsAddCustomerDialogOpen] = useState(false);
  const [isEditCustomerDialogOpen, setIsEditCustomerDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerFormData, setCustomerFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
  });

  // Check authentication and redirect if not admin
  useEffect(() => {
    if (authLoading) return; // Wait for auth to load
    
    if (!isAuthenticated || !user?.isAdmin) {
      console.log('AdminDashboard: Redirecting to home - user is not authenticated or not admin');
      navigate('/');
      return;
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  // Load data on component mount
  useEffect(() => {
    if (authLoading || !isAuthenticated || !user?.isAdmin) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        await apiStore.initialize();
        setProducts(apiStore.getProducts());
        setCategories(apiStore.getCategoryObjects());
        setOrders(apiStore.getOrders());
        setCustomers(apiStore.getCustomers());
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [user, isAuthenticated, authLoading]);

  // Ensure customers are loaded when switching to the Customers tab
  useEffect(() => {
    if (activeTab === 'customers') {
      apiStore.loadCustomers().then(() => setCustomers(apiStore.getCustomers()));
    }
  }, [activeTab]);

  const handleProductInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProductFormData({
      ...productFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCategoryInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCategoryFormData({
      ...categoryFormData,
      [e.target.name]: e.target.value,
    });
  };

  const resetProductForm = () => {
    setProductFormData({
      name: '',
      price: '',
      image: '',
      category: '',
      description: '',
      stock: '',
      productCode: ''
    });
  };

  const resetCategoryForm = () => {
    setCategoryFormData({
      name: '',
      description: '',
    });
  };

  const generateProductCode = (category: string) => {
    const prefix = category.substring(0, 2).toUpperCase();
    const existingCodes = products
      .filter(p => p.category === category)
      .map(p => parseInt(p.productCode.slice(2)));
    const nextNumber = Math.max(0, ...existingCodes) + 1;
    return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductFormData(prev => ({
          ...prev,
          image: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productFormData.category) {
      toast.error('Please select a category');
      return;
    }
    
    const productCode = generateProductCode(productFormData.category);
    
    try {
      await apiStore.addProduct({
      name: productFormData.name,
      category: productFormData.category,
        price: parseFloat(productFormData.price),
      description: productFormData.description,
      stock: parseInt(productFormData.stock),
        image: productFormData.image,
        productCode
    });

      setProducts(apiStore.getProducts());
      resetProductForm();
    setIsAddProductDialogOpen(false);
      toast.success('Product added successfully');
    } catch (error) {
      console.error('Failed to add product:', error);
      toast.error('Failed to add product');
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
      category: product.category,
      description: product.description,
      stock: product.stock.toString(),
      productCode: product.productCode
    });
    setIsEditProductDialogOpen(true);
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      await apiStore.updateProduct(editingProduct.id, {
      name: productFormData.name,
        price: parseFloat(productFormData.price),
      image: productFormData.image,
      category: productFormData.category,
      description: productFormData.description,
      stock: parseInt(productFormData.stock),
        productCode: productFormData.productCode
    });

      setProducts(apiStore.getProducts());
    setEditingProduct(null);
    resetProductForm();
      setIsEditProductDialogOpen(false);
      toast.success('Product updated successfully');
    } catch (error) {
      console.error('Failed to update product:', error);
      toast.error('Failed to update product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await apiStore.deleteProduct(id);
        setProducts(apiStore.getProducts());
        toast.success('Product deleted successfully');
      } catch (error) {
        console.error('Failed to delete product:', error);
        toast.error('Failed to delete product');
      }
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleAddCategory called', categoryFormData);
    try {
      await apiStore.addCategory(categoryFormData);
      setCategories(apiStore.getCategoryObjects());
      resetCategoryForm();
    setIsAddCategoryDialogOpen(false);
      toast.success('Category added successfully');
    } catch (error) {
      console.error('Failed to add category:', error);
      toast.error('Failed to add category');
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryFormData({
      name: category.name,
      description: category.description,
    });
    setIsEditCategoryDialogOpen(true);
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    try {
      await apiStore.updateCategory(editingCategory.id, categoryFormData);
      setCategories(apiStore.getCategoryObjects());
    setEditingCategory(null);
    resetCategoryForm();
      setIsEditCategoryDialogOpen(false);
      toast.success('Category updated successfully');
    } catch (error) {
      console.error('Failed to update category:', error);
      toast.error('Failed to update category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await apiStore.deleteCategory(id);
        setCategories(apiStore.getCategoryObjects());
        toast.success('Category deleted successfully');
      } catch (error) {
        console.error('Failed to delete category:', error);
        toast.error('Failed to delete category');
      }
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: Order['status']) => {
    try {
      await apiStore.updateOrderStatus(orderId, status);
      setOrders(apiStore.getOrders());
      toast.success(`Order status updated to ${status}`);
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const handleOrderRemove = async (orderId: number) => {
    if (window.confirm('Are you sure you want to remove this order?')) {
      try {
        await apiStore.deleteOrder(orderId);
        setOrders(apiStore.getOrders());
        toast.success('Order removed successfully');
      } catch (error) {
        console.error('Failed to remove order:', error);
        toast.error('Failed to remove order');
      }
    }
  };

  const handleRemoveCustomer = async (customerId: number) => {
    if (window.confirm('Are you sure you want to remove this customer? This will also remove all their orders.')) {
      try {
        await apiStore.deleteCustomer(customerId);
        setCustomers(apiStore.getCustomers());
        setOrders(apiStore.getOrders());
        toast.success('Customer and their orders removed');
      } catch (error) {
        console.error('Failed to remove customer:', error);
        toast.error('Failed to remove customer');
      }
    }
  };

  const handleCustomerInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerFormData({
      ...customerFormData,
      [e.target.name]: e.target.value,
    });
  };

  const resetCustomerForm = () => {
    setCustomerFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      postal_code: '',
    });
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiStore.addCustomer({
        ...customerFormData,
        order_count: 0,
        total_spent: 0
      });
      resetCustomerForm();
      setIsAddCustomerDialogOpen(false);
      toast.success('Customer added successfully');
    } catch (error) {
      console.error('Failed to add customer:', error);
      toast.error('Failed to add customer');
    }
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setCustomerFormData({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      postal_code: customer.postal_code,
    });
    setIsEditCustomerDialogOpen(true);
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    try {
      await apiStore.updateCustomer(editingCustomer.id, customerFormData);
      setEditingCustomer(null);
      resetCustomerForm();
      setIsEditCustomerDialogOpen(false);
      toast.success('Customer updated successfully');
    } catch (error) {
      console.error('Failed to update customer:', error);
      toast.error('Failed to update customer');
    }
  };

  const handleDeleteCustomer = async (customerId: number) => {
    if (window.confirm('Are you sure you want to remove this customer?')) {
      try {
        await apiStore.deleteCustomer(customerId);
        toast.success('Customer removed');
      } catch (error) {
        console.error('Failed to remove customer:', error);
        toast.error('Failed to remove customer');
      }
    }
  };

  const sortedProducts = useMemo(() => {
    const sorted = [...products];
    sorted.sort((a, b) => {
      let aValue = a[productSort.field];
      let bValue = b[productSort.field];
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      if (aValue < bValue) return productSort.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return productSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [products, productSort]);

  const handleProductSort = (field: string) => {
    setProductSort(prev => {
      if (prev.field === field) {
        return { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { field, direction: 'asc' };
    });
  };

  // Calculate summary metrics
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const receivedRevenue = orders.filter(o => o.status === 'payment_received').reduce((sum, o) => sum + o.total + o.shipping_cost, 0);

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect if not authenticated or not admin
  if (!isAuthenticated || !user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border p-4 text-center">
            <div className="text-2xl font-bold">{totalProducts}</div>
            <div className="text-xs text-muted-foreground">Total Products</div>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <div className="text-2xl font-bold">{totalCategories}</div>
            <div className="text-xs text-muted-foreground">Categories</div>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <div className="text-2xl font-bold">{totalStock}</div>
            <div className="text-xs text-muted-foreground">Total Stock</div>
              </div>
          <div className="rounded-lg border p-4 text-center">
            <div className="text-2xl font-bold text-green-600">৳{receivedRevenue.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Received Revenue</div>
              </div>
        </div>

        {/* Tabs for Products, Orders, and Customers */}
        <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>
          
          <TabsContent value="products">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Products</CardTitle>
                <Dialog open={isAddProductDialogOpen} onOpenChange={setIsAddProductDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Product
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add New Product</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddProduct} className="space-y-4">
                      <div>
                        <Label htmlFor="productName">Product Name</Label>
                        <Input
                          id="productName"
                          name="name"
                          required
                          value={productFormData.name}
                          onChange={handleProductInputChange}
                        />
                      </div>
                      <div>
                        <Label htmlFor="productCategory">Category</Label>
                        <Select
                          name="category"
                          value={productFormData.category}
                          onValueChange={(value) => 
                            setProductFormData(prev => ({ ...prev, category: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.name} value={category.name}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="productImage">Product Image</Label>
                        <div className="flex gap-4 items-center">
                          <Input
                            id="productImage"
                            name="image"
                            type="url"
                            placeholder="Image URL"
                            value={productFormData.image}
                            onChange={handleProductInputChange}
                          />
                          <div className="text-center">
                            <Label htmlFor="localImage" className="cursor-pointer">
                              <div className="px-3 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80">
                                Upload
                              </div>
                            </Label>
                            <Input
                              id="localImage"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleImageUpload}
                            />
                          </div>
                        </div>
                        {productFormData.image && (
                          <div className="mt-2">
                            <img
                              src={productFormData.image}
                              alt="Preview"
                              className="w-20 h-20 object-cover rounded-md"
                            />
                          </div>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="productPrice">Price</Label>
                        <Input
                          id="productPrice"
                          name="price"
                          type="number"
                          required
                          value={productFormData.price}
                          onChange={handleProductInputChange}
                        />
                      </div>
                      <div>
                        <Label htmlFor="productStock">Stock</Label>
                        <Input
                          id="productStock"
                          name="stock"
                          type="number"
                          required
                          value={productFormData.stock}
                          onChange={handleProductInputChange}
                        />
                      </div>
                      <div>
                        <Label htmlFor="productDescription">Description</Label>
                        <Textarea
                          id="productDescription"
                          name="description"
                          required
                          value={productFormData.description}
                          onChange={handleProductInputChange}
                        />
                      </div>
                      <Button type="submit" className="w-full">Add Product</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead onClick={() => handleProductSort('name')} className="cursor-pointer select-none">
                        Name {productSort.field === 'name' && (productSort.direction === 'asc' ? '▲' : '▼')}
                      </TableHead>
                      <TableHead onClick={() => handleProductSort('productCode')} className="cursor-pointer select-none">
                        Code
                      </TableHead>
                      <TableHead onClick={() => handleProductSort('category')} className="cursor-pointer select-none">
                        Category {productSort.field === 'category' && (productSort.direction === 'asc' ? '▲' : '▼')}
                      </TableHead>
                      <TableHead onClick={() => handleProductSort('price')} className="cursor-pointer select-none">
                        Price {productSort.field === 'price' && (productSort.direction === 'asc' ? '▲' : '▼')}
                      </TableHead>
                      <TableHead onClick={() => handleProductSort('stock')} className="cursor-pointer select-none">
                        Stock {productSort.field === 'stock' && (productSort.direction === 'asc' ? '▲' : '▼')}
                      </TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.productCode}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>৳{product.price}</TableCell>
                        <TableCell>{product.stock}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <div className="grid gap-4">
              {orders.map((order) => {
                const customer = customers.find(c => c.id === order.customer_id);
                return (
                  <div key={order.id} className="rounded-lg border p-4 shadow-sm flex flex-col sm:flex-row sm:items-stretch gap-2 bg-white dark:bg-zinc-900 dark:border-zinc-800">
                    {/* Left: Main Info */}
                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-base truncate text-foreground">Order #{order.order_number}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : order.status === 'delivered' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'}`}>{order.status.replace('_', ' ')}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:gap-6 text-xs text-muted-foreground mb-1">
                        <div className="truncate">
                          <span className="font-medium text-foreground">{customer ? customer.first_name : ''} {customer ? customer.last_name : ''}</span> ({customer ? customer.phone : ''})
                        </div>
                        <div className="truncate">{customer ? customer.address : ''}{customer && customer.city ? `, ${customer.city}` : ''}</div>
                        <div>{new Date(order.created_at).toLocaleDateString()}</div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs mb-1">
                        {order.items.map(item => (
                          <span key={item.product_code} className="bg-muted px-2 py-0.5 rounded dark:bg-zinc-800 dark:text-zinc-100">
                            {item.product_name} x {item.quantity} (৳{item.price})
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs mb-1">
                        <span>Payment: <span className="font-medium">{order.payment_method}</span></span>
                        <span>Shipping: <span className="font-medium">{order.shipping_cost === 60 ? 'Inside Dhaka (৳60)' : 'Outside Dhaka (৳120)'}</span></span>
                        <span className={order.status === 'payment_received' ? 'text-green-600 dark:text-green-300' : 'text-yellow-600 dark:text-yellow-300'}>
                          Payment: {order.status === 'payment_received' ? 'Received' : 'Pending'}
                        </span>
                      </div>
                      <div className="font-bold text-lg text-primary">৳{order.total + order.shipping_cost}</div>
                    </div>
                    {/* Right: Action Buttons */}
                    <div className="flex flex-row sm:flex-col gap-2 sm:ml-4 items-end sm:items-center justify-end min-w-max">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 w-28" onClick={() => handleOrderStatusChange(order.id, 'delivered')}>Mark Delivered</Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 w-28" onClick={() => handleOrderStatusChange(order.id, 'payment_received')}>Received Payment</Button>
                      <Button size="sm" className="bg-red-600 hover:bg-red-700 w-28" onClick={() => handleOrderRemove(order.id)}>Remove Order</Button>
                    </div>
                  </div>
                );
              })}
              {orders.length === 0 && (
                <div className="text-center text-muted-foreground py-12">No orders found.</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="customers">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Customers</h2>
              <Button onClick={() => setIsAddCustomerDialogOpen(true)}>Add Customer</Button>
            </div>
            <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>{customer.first_name} {customer.last_name}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.phone}</TableCell>
                      <TableCell>{customer.address}, {customer.city}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" onClick={() => handleEditCustomer(customer)}>Edit</Button>
                        <Button size="sm" variant="destructive" className="ml-2" onClick={() => handleDeleteCustomer(customer.id)}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  </TableBody>
                </Table>
            </div>
            {/* Add Customer Dialog */}
            <Dialog open={isAddCustomerDialogOpen} onOpenChange={setIsAddCustomerDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Customer</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddCustomer} className="space-y-4">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input id="first_name" name="first_name" value={customerFormData.first_name} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input id="last_name" name="last_name" value={customerFormData.last_name} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" value={customerFormData.email} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" value={customerFormData.phone} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" name="address" value={customerFormData.address} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" name="city" value={customerFormData.city} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="postal_code">Postal Code</Label>
                    <Input id="postal_code" name="postal_code" value={customerFormData.postal_code} onChange={handleCustomerInputChange} />
                  </div>
                  <Button type="submit" className="w-full">Add</Button>
                </form>
              </DialogContent>
            </Dialog>
            {/* Edit Customer Dialog */}
            <Dialog open={isEditCustomerDialogOpen} onOpenChange={setIsEditCustomerDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Customer</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateCustomer} className="space-y-4">
                  <div>
                    <Label htmlFor="edit_first_name">First Name</Label>
                    <Input id="edit_first_name" name="first_name" value={customerFormData.first_name} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="edit_last_name">Last Name</Label>
                    <Input id="edit_last_name" name="last_name" value={customerFormData.last_name} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="edit_email">Email</Label>
                    <Input id="edit_email" name="email" type="email" value={customerFormData.email} onChange={handleCustomerInputChange} required />
                  </div>
                  <div>
                    <Label htmlFor="edit_phone">Phone</Label>
                    <Input id="edit_phone" name="phone" value={customerFormData.phone} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="edit_address">Address</Label>
                    <Input id="edit_address" name="address" value={customerFormData.address} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="edit_city">City</Label>
                    <Input id="edit_city" name="city" value={customerFormData.city} onChange={handleCustomerInputChange} />
                  </div>
                  <div>
                    <Label htmlFor="edit_postal_code">Postal Code</Label>
                    <Input id="edit_postal_code" name="postal_code" value={customerFormData.postal_code} onChange={handleCustomerInputChange} />
                  </div>
                  <Button type="submit" className="w-full">Update</Button>
                </form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="categories">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Categories</h2>
              <Button onClick={() => setIsAddCategoryDialogOpen(true)}>Add Category</Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.name}>
                    <TableCell>{cat.name}</TableCell>
                    <TableCell>{cat.description}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => handleEditCategory(cat)}>Edit</Button>
                      <Button size="sm" variant="destructive" className="ml-2" onClick={() => handleDeleteCategory(cat.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {/* Add Category Dialog */}
            <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Category</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div>
                    <Label htmlFor="catName">Name</Label>
                    <Input id="catName" value={categoryFormData.name} onChange={e => setCategoryFormData(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div>
                    <Label htmlFor="catDesc">Description</Label>
                    <Input id="catDesc" value={categoryFormData.description} onChange={e => setCategoryFormData(f => ({ ...f, description: e.target.value }))} required />
                  </div>
                  <Button type="submit" className="w-full">Add</Button>
                </form>
              </DialogContent>
            </Dialog>
            {/* Edit Category Dialog */}
            <Dialog open={isEditCategoryDialogOpen} onOpenChange={setIsEditCategoryDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Category</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateCategory} className="space-y-4">
                  <div>
                    <Label htmlFor="editCatName">Name</Label>
                    <Input id="editCatName" value={categoryFormData.name} onChange={e => setCategoryFormData(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div>
                    <Label htmlFor="editCatDesc">Description</Label>
                    <Input id="editCatDesc" value={categoryFormData.description} onChange={e => setCategoryFormData(f => ({ ...f, description: e.target.value }))} required />
                  </div>
                  <Button type="submit" className="w-full">Update</Button>
                </form>
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>

        {/* Edit Product Dialog */}
        <Dialog open={isEditProductDialogOpen} onOpenChange={setIsEditProductDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Product Name</Label>
                <Input
                  id="edit-name"
                  name="name"
                  required
                  value={productFormData.name}
                  onChange={handleProductInputChange}
                />
              </div>
              <div>
                <Label htmlFor="edit-productCode">Product Code</Label>
                <Input
                  id="edit-productCode"
                  name="productCode"
                  value={editingProduct?.productCode || ''}
                  readOnly
                />
              </div>
              <div>
                <Label htmlFor="edit-price">Price (৳)</Label>
                <Input
                  id="edit-price"
                  name="price"
                  type="number"
                  required
                  value={productFormData.price}
                  onChange={handleProductInputChange}
                />
              </div>
              <div>
                <Label htmlFor="edit-image">Image URL</Label>
                <Input
                  id="edit-image"
                  name="image"
                  type="url"
                  required
                  value={productFormData.image}
                  onChange={handleProductInputChange}
                />
              </div>
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select value={productFormData.category} onValueChange={(value) => setProductFormData({...productFormData, category: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.name} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-stock">Stock</Label>
                <Input
                  id="edit-stock"
                  name="stock"
                  type="number"
                  required
                  value={productFormData.stock}
                  onChange={handleProductInputChange}
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  required
                  value={productFormData.description}
                  onChange={handleProductInputChange}
                />
              </div>
              <Button type="submit" className="w-full">Update Product</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminDashboard;
