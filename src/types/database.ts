export type FrameSizeOption = {
  label: string;
  dimensions: string;
  priceDelta: number;
};

export type FrameColorOption = {
  name: string;
  hex: string;
};

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  editorial_tagline: string | null;
  image_url: string | null;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  category?: Category | null;
  name: string;
  slug: string;
  arabic_title: string | null;
  short_description: string | null;
  description: string;
  price: number;
  compare_at_price: number | null;
  sku: string | null;
  stock_quantity: number;
  is_customizable: boolean;
  is_best_seller: boolean;
  is_featured: boolean;
  is_active: boolean;
  frame_sizes: FrameSizeOption[];
  frame_colors: FrameColorOption[];
  materials: string | null;
  dimensions_summary: string | null;
  weight_kg: number | null;
  delivery_estimate: string;
  specifications: Record<string, string>;
  seo_title: string | null;
  seo_description: string | null;
  images?: ProductImage[];
  created_at?: string;
}

export interface Review {
  id: string;
  product_id: string;
  author_name: string;
  author_location: string | null;
  rating: number;
  title: string | null;
  comment: string;
  image_url: string | null;
  is_verified_purchase: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  product_image: string | null;
  frame_size: string | null;
  frame_color: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  customization_details: Record<string, string> | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  shipping_address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  order_source: "online" | "offline" | "whatsapp" | "showroom";
  status:
    | "pending"
    | "confirmed"
    | "in_production"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "refunded";
  payment_status:
    | "pending"
    | "paid"
    | "failed"
    | "refunded"
    | "cash_on_delivery"
    | "bank_transfer";
  payment_method: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  coupon_code: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total_amount: number;
  currency: string;
  tracking_number: string | null;
  tracking_carrier: string | null;
  notes: string | null;
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CustomArtRequest {
  id: string;
  request_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  arabic_calligraphy_text: string | null;
  personalized_names: string | null;
  frame_size: string;
  frame_finish: string;
  design_notes: string;
  reference_image_url: string | null;
  budget_range: string | null;
  status: "new" | "reviewing" | "quoted" | "in_production" | "completed" | "archived";
  created_at: string;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  arabicTitle?: string | null;
  image: string;
  unitPrice: number;
  compareAtPrice?: number | null;
  frameSize: string;
  frameColor?: string;
  quantity: number;
  isCustomizable?: boolean;
  customizationText?: string;
}
