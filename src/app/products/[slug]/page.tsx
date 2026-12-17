import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/data/catalog";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);

  if (!product) {
    return { title: "Artwork Not Found" };
  }

  const primaryImage =
    product.images?.[0]?.image_url || "/images/hero-interior.jpg";

  return {
    title: product.seo_title || product.name,
    description:
      product.seo_description || product.short_description || product.description,
    openGraph: {
      title: product.name,
      description: product.short_description || product.description,
      images: [primaryImage],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, reviews, related } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://globalislamic.com";
  const primaryImage =
    product.images?.[0]?.image_url || "/images/hero-interior.jpg";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [`${siteUrl}${primaryImage}`],
    description: product.description,
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: "GLOBAL ISLAMIC",
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/MadeToOrder",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        reviews={reviews}
        related={related}
      />
    </>
  );
}
