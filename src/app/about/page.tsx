import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Luxury Islamic Art Atelier",
  description:
    "At Global Islamic, we transform timeless Islamic expressions into museum-grade monochrome works of art.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      <section className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            The House of Global Islamic
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal mt-3 max-w-4xl leading-tight">
            WHERE FAITH MEETS ARCHITECTURAL STILLNESS.
          </h1>
          <p className="text-base sm:text-lg text-[#111111]/80 max-w-2xl mt-6 leading-relaxed font-light">
            At Global Islamic, we transform timeless Islamic expressions into
            meaningful works of art, bringing elegance, inspiration and
            spirituality into your living spaces.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 relative aspect-[4/3] border border-[#E5E5E5] bg-[#F8F8F8] overflow-hidden">
          <Image
            src="/images/brand-story-interior.jpg"
            alt="Global Islamic reading sanctuary"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-editorial text-3xl sm:text-4xl">
            Disciplined Monochrome. Museum Craftsmanship.
          </h2>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
            Every Global Islamic composition rejects visual clutter. By
            working exclusively within pure blacks, crisp gallery whites, and
            tactile charcoal papers, the sacred geometry and classical Arabic
            scripts—Thuluth, Square Kufic, and Diwani—stand with quiet authority
            in modern residences.
          </p>
          <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
            From 310gsm archival cotton rag and carbon-black pigment inks to
            anti-reflective museum glazing and custom crating for worldwide
            delivery, every piece is engineered to endure for generations.
          </p>
          <div className="pt-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
            >
              <span>Explore Editions</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
