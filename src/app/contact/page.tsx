import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Atelier",
  description:
    "Reach Global Islamic for custom commissions, interior trade inquiries, and worldwide shipping support.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      <section className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Private Client Concierge
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal mt-3">
            Contact Global Islamic
          </h1>
          <p className="text-sm sm:text-base text-[#888888] max-w-xl mt-4">
            Interior designers, private collectors, and custom commission
            inquiries are welcomed seven days a week.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="border border-[#E5E5E5] p-8 space-y-4">
          <MessageCircle className="h-5 w-5 stroke-[1.5]" />
          <h2 className="font-editorial text-2xl">WhatsApp Concierge</h2>
          <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
            Direct sizing advice, wall mockups, and express order assistance.
          </p>
          <a
            href="https://wa.me/919999999999?text=Assalamu%20Alaikum%20Global%20Islamic"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border-b border-[#000000] pb-1"
          >
            <span>Message Atelier</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="border border-[#E5E5E5] p-8 space-y-4">
          <Mail className="h-5 w-5 stroke-[1.5]" />
          <h2 className="font-editorial text-2xl">Editorial &amp; Trade Desk</h2>
          <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
            Architectural projects, bulk Majlis installations, and press.
          </p>
          <p className="text-xs font-medium tracking-wide">
            concierge@globalislamic.com
          </p>
        </div>

        <div className="border border-[#E5E5E5] p-8 space-y-4">
          <MapPin className="h-5 w-5 stroke-[1.5]" />
          <h2 className="font-editorial text-2xl">Bespoke Commissions</h2>
          <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
            Submit custom Arabic calligraphy briefs, dimensions, and framing
            specifications online.
          </p>
          <Link
            href="/customize"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border-b border-[#000000] pb-1"
          >
            <span>Open Commission Portal</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
