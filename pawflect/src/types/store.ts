export interface VariationOption {
  label: string;
  colorHex?: string;
  priceDelta?: number;
  stock?: number;
}

export interface ProductVariation {
  name: string; // e.g., "Size", "Color"
  options: VariationOption[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  price: number;
  discount_price: number | null;
  category_id: string;
  images: string[];
  variations: ProductVariation[];
  stock: number;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  rating: number;
  review_count: number;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  customer_name: string;
  pet_name?: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order: number;
  active: boolean;
}

export interface CartItem {
  id: string; // composite product.id + serialized variations
  product: Product;
  selectedVariations: Record<string, string>;
  unitPrice: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_image: string;
  selected_variations: Record<string, string>;
  unit_price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discount_amount: number;
  coupon_code: string | null;
  total: number;
  status: OrderStatus;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  promo_banner_text: string;
  promo_banner_active: boolean;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_image_url: string;
  offer_banner_title: string;
  offer_banner_subtitle: string;
  offer_banner_code: string;
  newsletter_title: string;
  newsletter_subtitle: string;
  updated_at: string;
}

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'customer';
}
