import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SETTINGS,
} from '../data/seedData';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  SiteSettings,
} from '../types/store';

const KEYS = {
  products: 'pawflect_products_v1',
  categories: 'pawflect_categories_v1',
  orders: 'pawflect_orders_v1',
  reviews: 'pawflect_reviews_v1',
  coupons: 'pawflect_coupons_v1',
  settings: 'pawflect_settings_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Compress uploaded image for fast local persistence & clean previews
async function fileToCompressedDataUrl(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const storeService = {
  // ---------------- PRODUCTS ----------------
  async getProducts(): Promise<Product[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data as Product[];
    }
    return readLocal<Product[]>(KEYS.products, SEED_PRODUCTS);
  },

  async saveProduct(product: Omit<Product, 'id' | 'created_at'> & { id?: string }): Promise<Product> {
    const sb = getSupabaseClient();
    const isEdit = Boolean(product.id);
    const id = product.id || `prod-${Date.now()}`;
    const payload: Product = {
      ...product,
      id,
      created_at: new Date().toISOString(),
    };

    if (sb) {
      if (isEdit) {
        const { data, error } = await sb
          .from('products')
          .update({
            name: payload.name,
            slug: payload.slug,
            description: payload.description,
            short_description: payload.short_description,
            price: payload.price,
            discount_price: payload.discount_price,
            category_id: payload.category_id,
            images: payload.images,
            variations: payload.variations,
            stock: payload.stock,
            is_featured: payload.is_featured,
            is_best_seller: payload.is_best_seller,
            is_new_arrival: payload.is_new_arrival,
          })
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as Product;
      } else {
        const { id: _ignore, ...insertBody } = payload;
        const { data, error } = await sb
          .from('products')
          .insert(insertBody)
          .select()
          .single();
        if (!error && data) return data as Product;
      }
    }

    const existing = readLocal<Product[]>(KEYS.products, SEED_PRODUCTS);
    let updated: Product[];
    if (isEdit) {
      updated = existing.map((p) => (p.id === id ? { ...p, ...payload, created_at: p.created_at } : p));
    } else {
      updated = [payload, ...existing];
    }
    writeLocal(KEYS.products, updated);
    return payload;
  },

  async deleteProduct(id: string): Promise<void> {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.from('products').delete().eq('id', id);
    }
    const existing = readLocal<Product[]>(KEYS.products, SEED_PRODUCTS);
    writeLocal(
      KEYS.products,
      existing.filter((p) => p.id !== id)
    );
  },

  // ---------------- IMAGE UPLOAD ----------------
  async uploadProductImage(file: File): Promise<string> {
    const sb = getSupabaseClient();
    if (sb) {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from('product-images').upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (!error) {
        const { data } = sb.storage.from('product-images').getPublicUrl(fileName);
        if (data?.publicUrl) return data.publicUrl;
      }
    }
    return fileToCompressedDataUrl(file);
  },

  // ---------------- CATEGORIES ----------------
  async getCategories(): Promise<Category[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data && data.length > 0) return data as Category[];
    }
    return readLocal<Category[]>(KEYS.categories, SEED_CATEGORIES);
  },

  async saveCategory(cat: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
    const sb = getSupabaseClient();
    const isEdit = Boolean(cat.id);
    const id = cat.id || `cat-${Date.now()}`;
    const payload: Category = { ...cat, id };

    if (sb) {
      if (isEdit) {
        const { data, error } = await sb
          .from('categories')
          .update({
            name: payload.name,
            slug: payload.slug,
            description: payload.description,
            image_url: payload.image_url,
            display_order: payload.display_order,
          })
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as Category;
      } else {
        const { id: _ignore, ...insertBody } = payload;
        const { data, error } = await sb.from('categories').insert(insertBody).select().single();
        if (!error && data) return data as Category;
      }
    }

    const existing = readLocal<Category[]>(KEYS.categories, SEED_CATEGORIES);
    const updated = isEdit
      ? existing.map((c) => (c.id === id ? payload : c))
      : [...existing, payload];
    writeLocal(KEYS.categories, updated);
    return payload;
  },

  async deleteCategory(id: string): Promise<void> {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.from('categories').delete().eq('id', id);
    }
    const existing = readLocal<Category[]>(KEYS.categories, SEED_CATEGORIES);
    writeLocal(
      KEYS.categories,
      existing.filter((c) => c.id !== id)
    );
  },

  // ---------------- REVIEWS ----------------
  async getReviews(productId?: string): Promise<Review[]> {
    const sb = getSupabaseClient();
    if (sb) {
      let query = sb.from('reviews').select('*').order('created_at', { ascending: false });
      if (productId) query = query.eq('product_id', productId);
      const { data, error } = await query;
      if (!error && data) return data as Review[];
    }
    const all = readLocal<Review[]>(KEYS.reviews, SEED_REVIEWS);
    return productId ? all.filter((r) => r.product_id === productId) : all;
  },

  async addReview(review: Omit<Review, 'id' | 'created_at'>): Promise<Review> {
    const sb = getSupabaseClient();
    const payload: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    if (sb) {
      const { id: _ignore, ...insertBody } = payload;
      const { data, error } = await sb.from('reviews').insert(insertBody).select().single();
      if (!error && data) return data as Review;
    }
    const existing = readLocal<Review[]>(KEYS.reviews, SEED_REVIEWS);
    writeLocal(KEYS.reviews, [payload, ...existing]);
    return payload;
  },

  // ---------------- COUPONS ----------------
  async getCoupons(): Promise<Coupon[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb.from('coupons').select('*');
      if (!error && data) return data as Coupon[];
    }
    return readLocal<Coupon[]>(KEYS.coupons, SEED_COUPONS);
  },

  async validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; coupon?: Coupon; message: string }> {
    const coupons = await this.getCoupons();
    const found = coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.active);
    if (!found) return { valid: false, message: 'Invalid or expired coupon code.' };
    if (subtotal < found.min_order) {
      return { valid: false, message: `Minimum order of $${found.min_order} required for ${found.code}.` };
    }
    return { valid: true, coupon: found, message: `Coupon ${found.code} applied!` };
  },

  // ---------------- ORDERS ----------------
  async getOrders(): Promise<Order[]> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as Order[];
    }
    return readLocal<Order[]>(KEYS.orders, SEED_ORDERS);
  },

  async createOrder(orderData: Omit<Order, 'id' | 'order_number' | 'created_at' | 'status'>): Promise<Order> {
    const sb = getSupabaseClient();
    const orderNumber = `PF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload: Order = {
      ...orderData,
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    if (sb) {
      const { id: _ignore, ...insertBody } = payload;
      const { data, error } = await sb.from('orders').insert(insertBody).select().single();
      if (!error && data) return data as Order;
    }

    const existing = readLocal<Order[]>(KEYS.orders, SEED_ORDERS);
    writeLocal(KEYS.orders, [payload, ...existing]);

    // Decrement product stock locally
    const products = readLocal<Product[]>(KEYS.products, SEED_PRODUCTS);
    const updatedProducts = products.map((p) => {
      const orderedQty = payload.items
        .filter((i) => i.product_id === p.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      return orderedQty > 0 ? { ...p, stock: Math.max(0, p.stock - orderedQty) } : p;
    });
    writeLocal(KEYS.products, updatedProducts);

    return payload;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.from('orders').update({ status }).eq('id', orderId);
    }
    const existing = readLocal<Order[]>(KEYS.orders, SEED_ORDERS);
    writeLocal(
      KEYS.orders,
      existing.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  },

  // ---------------- SITE SETTINGS (CMS) ----------------
  async getSiteSettings(): Promise<SiteSettings> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from('site_settings')
        .select('*')
        .eq('id', 'default')
        .single();
      if (!error && data) return data as SiteSettings;
    }
    return readLocal<SiteSettings>(KEYS.settings, SEED_SETTINGS);
  },

  async saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
    const sb = getSupabaseClient();
    const payload = { ...settings, updated_at: new Date().toISOString() };
    if (sb) {
      const { data, error } = await sb
        .from('site_settings')
        .upsert(payload)
        .select()
        .single();
      if (!error && data) return data as SiteSettings;
    }
    writeLocal(KEYS.settings, payload);
    return payload;
  },

  isUsingSupabase(): boolean {
    return isSupabaseConfigured();
  },
};
