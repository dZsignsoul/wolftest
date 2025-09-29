import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  DeleteCommand, 
  ScanCommand, 
  QueryCommand,
  BatchGetCommand,
  BatchWriteCommand
} from '@aws-sdk/lib-dynamodb';
import { AWS_CONFIG, isAWSConfigured } from './config';
import { MockDynamoDBService } from './mockDynamoDB';

// Initialize DynamoDB client only if AWS is configured
let dynamodb: DynamoDBDocumentClient | null = null;
let mockDb: MockDynamoDBService | null = null;

if (isAWSConfigured) {
  const client = new DynamoDBClient({
    region: AWS_CONFIG.region,
    credentials: AWS_CONFIG.credentials,
    ...(AWS_CONFIG.dynamodb.endpoint && { endpoint: AWS_CONFIG.dynamodb.endpoint })
  });
  dynamodb = DynamoDBDocumentClient.from(client);
} else {
  mockDb = new MockDynamoDBService();
}

// Table names
export const TABLES = {
  PRODUCTS: 'products',
  CATEGORIES: 'categories', 
  CART_ITEMS: 'cart_items',
  WISHLIST_ITEMS: 'wishlist_items',
  ORDERS: 'orders',
  ORDER_ITEMS: 'order_items',
  PROFILES: 'profiles'
};

// Database types based on original Supabase schema
export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  image_url?: string;
  category_id?: number;
  stock_quantity?: number;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  user_id: string;
  product_id: number;
  quantity: number;
  size?: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface WishlistItem {
  id: number;
  user_id: string;
  product_id: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  user_id: string;
  total_amount: number;
  status?: string;
  payment_intent_id?: string;
  shipping_address?: any;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  email?: string;
  full_name?: string;
  phone?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

// Database operations
export class DynamoDBService {
  // Generic CRUD operations
  async get<T>(tableName: string, key: Record<string, any>): Promise<T | null> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.get<T>(tableName, key);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      const result = await dynamodb.send(new GetCommand({
        TableName: tableName,
        Key: key
      }));
      return result.Item as T || null;
    } catch (error) {
      console.error(`Error getting item from ${tableName}:`, error);
      throw error;
    }
  }

  async put<T>(tableName: string, item: T): Promise<T> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.put<T>(tableName, item);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      await dynamodb.send(new PutCommand({
        TableName: tableName,
        Item: item
      }));
      return item;
    } catch (error) {
      console.error(`Error putting item to ${tableName}:`, error);
      throw error;
    }
  }

  async update<T>(
    tableName: string, 
    key: Record<string, any>, 
    updates: Partial<T>
  ): Promise<T> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.update<T>(tableName, key, updates);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      const updateExpression = 'SET ' + Object.keys(updates)
        .map(key => `#${key} = :${key}`)
        .join(', ');
      
      const expressionAttributeNames = Object.keys(updates).reduce((acc, key) => {
        acc[`#${key}`] = key;
        return acc;
      }, {} as Record<string, string>);

      const expressionAttributeValues = Object.entries(updates).reduce((acc, [key, value]) => {
        acc[`:${key}`] = value;
        return acc;
      }, {} as Record<string, any>);

      const result = await dynamodb.send(new UpdateCommand({
        TableName: tableName,
        Key: key,
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
      }));

      return result.Attributes as T;
    } catch (error) {
      console.error(`Error updating item in ${tableName}:`, error);
      throw error;
    }
  }

  async delete(tableName: string, key: Record<string, any>): Promise<void> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.delete(tableName, key);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      await dynamodb.send(new DeleteCommand({
        TableName: tableName,
        Key: key
      }));
    } catch (error) {
      console.error(`Error deleting item from ${tableName}:`, error);
      throw error;
    }
  }

  async scan<T>(tableName: string, filters?: Record<string, any>): Promise<T[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.scan<T>(tableName, filters);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      const result = await dynamodb.send(new ScanCommand({
        TableName: tableName,
        ...(filters && {
          FilterExpression: Object.keys(filters)
            .map(key => `#${key} = :${key}`)
            .join(' AND '),
          ExpressionAttributeNames: Object.keys(filters).reduce((acc, key) => {
            acc[`#${key}`] = key;
            return acc;
          }, {} as Record<string, string>),
          ExpressionAttributeValues: Object.entries(filters).reduce((acc, [key, value]) => {
            acc[`:${key}`] = value;
            return acc;
          }, {} as Record<string, any>)
        })
      }));
      return result.Items as T[] || [];
    } catch (error) {
      console.error(`Error scanning ${tableName}:`, error);
      throw error;
    }
  }

  async query<T>(
    tableName: string, 
    keyCondition: string,
    expressionAttributeValues: Record<string, any>,
    expressionAttributeNames?: Record<string, string>
  ): Promise<T[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.query<T>(tableName, keyCondition, expressionAttributeValues, expressionAttributeNames);
    }

    if (!dynamodb) {
      throw new Error('DynamoDB not initialized');
    }

    try {
      const result = await dynamodb.send(new QueryCommand({
        TableName: tableName,
        KeyConditionExpression: keyCondition,
        ExpressionAttributeValues: expressionAttributeValues,
        ...(expressionAttributeNames && { ExpressionAttributeNames: expressionAttributeNames })
      }));
      return result.Items as T[] || [];
    } catch (error) {
      console.error(`Error querying ${tableName}:`, error);
      throw error;
    }
  }

  // Specific business logic methods
  async getProducts(): Promise<Product[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getProducts();
    }
    return this.scan<Product>(TABLES.PRODUCTS, { is_active: true });
  }

  async getProduct(id: number): Promise<Product | null> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getProduct(id);
    }
    return this.get<Product>(TABLES.PRODUCTS, { id });
  }

  async getCategories(): Promise<Category[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getCategories();
    }
    return this.scan<Category>(TABLES.CATEGORIES);
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getCartItems(userId);
    }
    return this.query<CartItem>(
      TABLES.CART_ITEMS,
      'user_id = :userId',
      { ':userId': userId }
    );
  }

  async addToCart(cartItem: Omit<CartItem, 'id' | 'created_at' | 'updated_at'>): Promise<CartItem> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.addToCart(cartItem);
    }
    
    const now = new Date().toISOString();
    const id = Date.now(); // Simple ID generation - in production use proper UUID
    const item: CartItem = {
      ...cartItem,
      id,
      created_at: now,
      updated_at: now
    };
    return this.put<CartItem>(TABLES.CART_ITEMS, item);
  }

  async removeFromCart(id: number): Promise<void> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.removeFromCart(id);
    }
    return this.delete(TABLES.CART_ITEMS, { id });
  }

  async createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.createOrder(order);
    }
    
    const now = new Date().toISOString();
    const id = Date.now();
    const newOrder: Order = {
      ...order,
      id,
      created_at: now,
      updated_at: now
    };
    return this.put<Order>(TABLES.ORDERS, newOrder);
  }

  async getOrders(userId: string): Promise<Order[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getOrders(userId);
    }
    return this.query<Order>(
      TABLES.ORDERS,
      'user_id = :userId',
      { ':userId': userId }
    );
  }

  async createProfile(profile: Omit<Profile, 'created_at' | 'updated_at'>): Promise<Profile> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.createProfile(profile);
    }
    
    const now = new Date().toISOString();
    const newProfile: Profile = {
      ...profile,
      created_at: now,
      updated_at: now
    };
    return this.put<Profile>(TABLES.PROFILES, newProfile);
  }

  async getProfile(userId: string): Promise<Profile | null> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getProfile(userId);
    }
    return this.get<Profile>(TABLES.PROFILES, { user_id: userId });
  }

  // Wishlist methods
  async getWishlistItems(userId: string): Promise<WishlistItem[]> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.getWishlistItems(userId);
    }
    return this.query<WishlistItem>(
      TABLES.WISHLIST_ITEMS,
      'user_id = :userId',
      { ':userId': userId }
    );
  }

  async addToWishlist(wishlistItem: Omit<WishlistItem, 'id' | 'created_at' | 'updated_at'>): Promise<WishlistItem> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.addToWishlist(wishlistItem);
    }
    
    const now = new Date().toISOString();
    const id = Date.now(); // Simple ID generation - in production use proper UUID
    const item: WishlistItem = {
      ...wishlistItem,
      id,
      created_at: now,
      updated_at: now
    };
    return this.put<WishlistItem>(TABLES.WISHLIST_ITEMS, item);
  }

  async removeFromWishlist(id: number): Promise<void> {
    if (!isAWSConfigured && mockDb) {
      return mockDb.removeFromWishlist(id);
    }
    return this.delete(TABLES.WISHLIST_ITEMS, { id });
  }
}
