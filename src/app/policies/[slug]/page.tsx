import type { Metadata } from "next";
import { notFound } from "next/navigation";

const POLICIES: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    title: "Shipping Policy",
    subtitle: "Worldwide Museum-Grade Crating & Insured Courier Delivery",
    sections: [
      {
        heading: "Dispatch Timelines",
        body: "Ready-to-ship gallery editions dispatch within 48 hours of order confirmation. Custom calligraphy commissions and bespoke frame dimensions dispatch within 10–14 business days following your digital proof approval.",
      },
      {
        heading: "Worldwide Coverage",
        body: "We deliver globally across India, UAE, Saudi Arabia, UK, Europe, North America, and Southeast Asia via insured express air freight with shock-resistant corner protection.",
      },
    ],
  },
  returns: {
    title: "Return & Replacement Policy",
    subtitle: "Transit Protection & Collector Care",
    sections: [
      {
        heading: "Damaged in Transit",
        body: "Every framed piece is fully insured. In the rare event of transit damage, share photographs within 48 hours of delivery and our atelier will dispatch an immediate complimentary replacement.",
      },
      {
        heading: "Custom Commissions",
        body: "Because bespoke Arabic calligraphy and personalized frames are created exclusively to your specifications after proof sign-off, custom orders are non-returnable unless damaged in transit.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "Protection of Collector Records & Personal Data",
    sections: [
      {
        heading: "Data Collection & Use",
        body: "Global Islamic collects only the contact, shipping, and order details necessary to fulfill your artwork orders, process secure payments through Razorpay, and deliver WhatsApp/email dispatch updates.",
      },
      {
        heading: "Security",
        body: "All customer accounts, addresses, and order records are protected by Supabase Row Level Security and encrypted transport.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Atelier Terms of Sale & Intellectual Property",
    sections: [
      {
        heading: "Artwork Editions & Copyright",
        body: "All calligraphic compositions, layouts, and monochrome photography produced by Global Islamic remain the intellectual property of Global Islamic Atelier.",
      },
      {
        heading: "Pricing & Taxes",
        body: "Listed prices include standard archival framing as selected. International customs duties, if applicable at destination, are borne by the recipient unless stated otherwise.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  return { title: policy ? policy.title : "Policy" };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[960px] px-4 sm:px-8 py-16">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Global Islamic Governance
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-3">
            {policy.title}
          </h1>
          <p className="text-sm text-[#888888] mt-3">{policy.subtitle}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[960px] px-4 sm:px-8 py-16 space-y-10">
        {policy.sections.map((s) => (
          <div key={s.heading} className="space-y-3 border-b border-[#E5E5E5] pb-8">
            <h2 className="font-editorial text-2xl">{s.heading}</h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
