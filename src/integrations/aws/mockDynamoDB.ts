import { Product, Category, CartItem, WishlistItem, Order, Profile } from './dynamodb';

// Mock data for development
const mockProducts: Product[] = [
  {
    id: 1,
    name: "Golf Wang Striped Tee",
    price: 45.00,
    description: "Classic Golf Wang striped t-shirt in vibrant colors",
    image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    category_id: 1,
    stock_quantity: 25,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "Golf Le Fleur Hoodie",
    price: 85.00,
    description: "Premium hoodie with Golf Le Fleur branding",
    image_url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
    category_id: 1,
    stock_quantity: 15,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "Golf Wang Logo Cap",
    price: 35.00,
    description: "Embroidered logo cap in classic Golf Wang style",
    image_url: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400",
    category_id: 2,
    stock_quantity: 30,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 4,
    name: "Flowerboy Vinyl",
    price: 25.00,
    description: "Tyler, The Creator - Flower Boy Limited Edition Vinyl",
    image_url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
    category_id: 3,
    stock_quantity: 20,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 5,
    name: "Golf Wang Cargo Pants",
    price: 120.00,
    description: "Relaxed fit cargo pants with Golf Wang branding",
    image_url: "https://images.unsplash.com/photo-1506629905607-45c7c8c1a63e?w=400",
    category_id: 4,
    stock_quantity: 12,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const mockCategories: Category[] = [
  {
    id: 1,
    name: "Clothing",
    description: "T-shirts, hoodies, and apparel",
    image_url: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "Accessories",
    description: "Hats, bags, and accessories",
    image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "Music",
    description: "Vinyl records and music merch",
    image_url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 4,
    name: "Bottoms",
    description: "Pants, shorts, and bottoms",
    image_url: "https://images.unsplash.com/photo-1506629905607-45c7c8c1a63e?w=400",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export class MockDynamoDBService {
  private cartItems: CartItem[] = [];
  private wishlistItems: WishlistItem[] = [];
  private orders: Order[] = [];
  private profiles: Profile[] = [];
  private nextId = 1000;

  // Generic CRUD operations
  async get<T>(tableName: string, key: Record<string, any>): Promise<T | null> {
    // Simple mock implementation
    return null;
  }

  async put<T>(tableName: string, item: T): Promise<T> {
    return item;
  }

  async update<T>(tableName: string, key: Record<string, any>, updates: Partial<T>): Promise<T> {
    // Simple mock implementation
    return updates as T;
  }

  async delete(tableName: string, key: Record<string, any>): Promise<void> {
    // Simple mock implementation
  }

  async scan<T>(tableName: string, filters?: Record<string, any>): Promise<T[]> {
    return [];
  }

  async query<T>(
    tableName: string,
    keyCondition: string,
    expressionAttributeValues: Record<string, any>,
    expressionAttributeNames?: Record<string, string>
  ): Promise<T[]> {
    return [];
  }

  // Business logic methods
  async getProducts(): Promise<Product[]> {
    return mockProducts.filter(p => p.is_active);
  }

  async getProduct(id: number): Promise<Product | null> {
    return mockProducts.find(p => p.id === id && p.is_active) || null;
  }

  async getCategories(): Promise<Category[]> {
    return mockCategories;
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    return this.cartItems.filter(item => item.user_id === userId);
  }

  async addToCart(cartItem: Omit<CartItem, 'id' | 'created_at' | 'updated_at'>): Promise<CartItem> {
    const now = new Date().toISOString();
    const newItem: CartItem = {
      ...cartItem,
      id: this.nextId++,
      created_at: now,
      updated_at: now
    };
    
    // Check if item already exists for this user/product/size/color combination
    const existingIndex = this.cartItems.findIndex(item => 
      item.user_id === newItem.user_id &&
      item.product_id === newItem.product_id &&
      item.size === newItem.size &&
      item.color === newItem.color
    );

    if (existingIndex >= 0) {
      // Update quantity of existing item
      this.cartItems[existingIndex].quantity += newItem.quantity;
      this.cartItems[existingIndex].updated_at = now;
      return this.cartItems[existingIndex];
    } else {
      // Add new item
      this.cartItems.push(newItem);
      return newItem;
    }
  }

  async removeFromCart(id: number): Promise<void> {
    this.cartItems = this.cartItems.filter(item => item.id !== id);
  }

  async createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const now = new Date().toISOString();
    const newOrder: Order = {
      ...order,
      id: this.nextId++,
      created_at: now,
      updated_at: now
    };
    this.orders.push(newOrder);
    return newOrder;
  }

  async getOrders(userId: string): Promise<Order[]> {
    return this.orders.filter(order => order.user_id === userId);
  }

  async createProfile(profile: Omit<Profile, 'created_at' | 'updated_at'>): Promise<Profile> {
    const now = new Date().toISOString();
    const newProfile: Profile = {
      ...profile,
      created_at: now,
      updated_at: now
    };
    this.profiles.push(newProfile);
    return newProfile;
  }

  async getProfile(userId: string): Promise<Profile | null> {
    return this.profiles.find(profile => profile.user_id === userId) || null;
  }

  async getWishlistItems(userId: string): Promise<WishlistItem[]> {
    return this.wishlistItems.filter(item => item.user_id === userId);
  }

  async addToWishlist(wishlistItem: Omit<WishlistItem, 'id' | 'created_at' | 'updated_at'>): Promise<WishlistItem> {
    const now = new Date().toISOString();
    const newItem: WishlistItem = {
      ...wishlistItem,
      id: this.nextId++,
      created_at: now,
      updated_at: now
    };

    // Check if item already exists for this user/product combination
    const existingItem = this.wishlistItems.find(item => 
      item.user_id === newItem.user_id && 
      item.product_id === newItem.product_id
    );

    if (!existingItem) {
      this.wishlistItems.push(newItem);
      return newItem;
    }
    
    return existingItem;
  }

  async removeFromWishlist(id: number): Promise<void> {
    this.wishlistItems = this.wishlistItems.filter(item => item.id !== id);
  }
}
