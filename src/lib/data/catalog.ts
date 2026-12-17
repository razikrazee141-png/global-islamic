import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from "@/lib/data/seed-catalog";
import type { Category, Product, Review } from "@/types/database";

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return SEED_CATEGORIES;

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_CATEGORIES;
    }
    return data as Category[];
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function getProducts(filters?: {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  bestSellerOnly?: boolean;
}): Promise<Product[]> {
  let products: Product[] = [];

  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select(
          `
          *,
          category:categories(*),
          images:product_images(*)
        `
        )
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        products = (data as Product[]).map((p) => ({
          ...p,
          images: (p.images ?? []).sort((a, b) => a.sort_order - b.sort_order),
        }));
      }
    }
  } catch {
    // fallback handled below
  }

  if (products.length === 0) {
    products = [...SEED_PRODUCTS];
  }

  if (filters?.categorySlug && filters.categorySlug !== "all") {
    products = products.filter(
      (p) => p.category?.slug === filters.categorySlug
    );
  }

  if (filters?.bestSellerOnly) {
    products = products.filter((p) => p.is_best_seller);
  }

  if (filters?.search) {
    const q = filters.search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.short_description ?? "").toLowerCase().includes(q) ||
        (p.arabic_title ?? "").includes(filters.search!) ||
        (p.category?.name ?? "").toLowerCase().includes(q)
    );
  }

  if (typeof filters?.minPrice === "number") {
    products = products.filter((p) => p.price >= filters.minPrice!);
  }

  if (typeof filters?.maxPrice === "number") {
    products = products.filter((p) => p.price <= filters.maxPrice!);
  }

  switch (filters?.sort) {
    case "price_asc":
      products.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      products.sort((a, b) => b.price - a.price);
      break;
    case "best_selling":
      products.sort(
        (a, b) => Number(b.is_best_seller) - Number(a.is_best_seller)
      );
      break;
    default:
      break;
  }

  return products;
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  reviews: Review[];
  related: Product[];
}> {
  const allProducts = await getProducts();
  const product = allProducts.find((p) => p.slug === slug) ?? null;

  if (!product) {
    return { product: null, reviews: [], related: [] };
  }

  let reviews: Review[] = [];
  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", product.id)
        .eq("is_approved", true)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        reviews = data as Review[];
      }
    }
  } catch {
    // fallback below
  }

  if (reviews.length === 0) {
    reviews = SEED_REVIEWS.filter(
      (r) => r.product_id === product.id || r.product_id === "prod-1"
    );
  }

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.category_id === product.category_id) -
        Number(a.category_id === product.category_id)
    )
    .slice(0, 4);

  return { product, reviews, related };
}
