import { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/data/catalog";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const categories = await getCategories();
  const active = categories.find((c) => c.slug === params.category);

  if (active) {
    return {
      title: active.seo_title || active.name,
      description: active.seo_description || active.description || undefined,
    };
  }

  return {
    title: "Shop All Islamic Wall Art & Calligraphy",
    description:
      "Browse Ayatul Kursi frames, Surah Al-Fatiha calligraphy, Quranic triptychs, and monochrome Islamic home décor.",
  };
}

export default async function ShopPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <Suspense fallback={<div className="py-24 text-center text-xs uppercase tracking-[0.25em] text-[#888888]">Loading Collection...</div>}>
      <ShopCatalogClient categories={categories} products={products} />
    </Suspense>
  );
}
