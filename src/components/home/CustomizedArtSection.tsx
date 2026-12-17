import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const CUSTOM_PILLARS = [
  "Custom Arabic calligraphy composed by master calligraphers",
  "Personalized family names, Nikah dates & house blessings",
  "Custom frame sizes tailored up to monumental architectural spans",
  "Bespoke monochrome designs & digital proofing before framing",
];

export function CustomizedArtSection() {
  return (
    <section className="bg-[#000000] text-[#FFFFFF] py-20 lg:py-32 border-b border-white/15">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-8 order-2 lg:order-1">
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
                Bespoke Atelier Commissions
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal tracking-[0.02em] leading-[1.06]">
                YOUR SPACE. YOUR STORY. YOUR ART.
              </h2>
            </div>

            <p className="text-base text-[#FFFFFF]/80 leading-relaxed font-light max-w-xl">
              Commission a singular Islamic wall piece conceived exclusively for
              your residence, Majlis, or architectural project. Our atelier
              guides you from verse selection and script rhythm to bespoke
              dimensions.
            </p>

            <ul className="space-y-3.5 pt-2">
              {CUSTOM_PILLARS.map((pillar) => (
                <li
                  key={pillar}
                  className="flex items-start gap-3 text-sm text-[#FFFFFF]/90"
                >
                  <Check className="h-4 w-4 shrink-0 mt-0.5 text-[#FFFFFF]" />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-4">
              <Link
                href="/customize"
                className="inline-flex items-center justify-center gap-3 bg-[#FFFFFF] text-[#000000] px-8 py-4 text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-[#F8F8F8] transition-colors"
              >
                <span>Start Custom Commission</span>
                <ArrowRight className="h-4 w-4 stroke-[1.5]" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center border border-white/40 text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em] hover:border-[#FFFFFF] transition-colors"
              >
                <span>Contact for Customization</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 relative aspect-[4/3] lg:aspect-[5/4] bg-[#111111] border border-white/15 overflow-hidden">
            <Image
              src="/images/custom-atelier.jpg"
              alt="Global Islamic master calligraphy studio desk with archival paper and frame samples"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
