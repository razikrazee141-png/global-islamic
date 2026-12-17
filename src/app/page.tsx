import { getCategories, getProducts } from "@/lib/data/catalog";
import { SEED_REVIEWS } from "@/lib/data/seed-catalog";
import { HeroSection } from "@/components/home/HeroSection";
import { CollectionsGrid } from "@/components/home/CollectionsGrid";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { CustomizedArtSection } from "@/components/home/CustomizedArtSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { InstagramGallerySection } from "@/components/home/InstagramGallerySection";

export const revalidate = 120;

export default async function HomePage() {
  const [categories, bestSellers] = await Promise.all([
    getCategories(),
    getProducts({ bestSellerOnly: true }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://globalislamic.com";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GLOBAL ISLAMIC",
    url: siteUrl,
    logo: `${siteUrl}/images/logo.png`,
    description:
      "Luxury Islamic Wall Art, Quranic Calligraphy, Arabic Typography & Architectural Home Décor.",
    sameAs: ["https://instagram.com/globalislamic.atelier"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <HeroSection />
      <CollectionsGrid categories={categories} />
      <BestSellersSection products={bestSellers} />
      <BrandStorySection />
      <CustomizedArtSection />
      <TestimonialsSection reviews={SEED_REVIEWS} />
      <InstagramGallerySection />
    </>
  );
}
