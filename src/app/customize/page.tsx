"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ArrowRight } from "lucide-react";

const FRAME_SIZES = [
  "24 × 36 in (60 × 90 cm)",
  "32 × 48 in (80 × 120 cm)",
  "40 × 60 in (100 × 150 cm)",
  "Panoramic 60 × 30 in (150 × 75 cm)",
  "Custom Architectural Span",
];

const FINISHES = [
  "Obsidian Black Ground · Matte Black Aluminum Frame",
  "Pure White Cotton Ground · Matte Black Ash Frame",
  "Charcoal Linen Ground · Shadow-Gap Frame",
];

export default function CustomizePage() {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [arabicText, setArabicText] = useState("");
  const [personalizedNames, setPersonalizedNames] = useState("");
  const [frameSize, setFrameSize] = useState(FRAME_SIZES[0]);
  const [frameFinish, setFrameFinish] = useState(FINISHES[0]);
  const [budgetRange, setBudgetRange] = useState("₹20,000 – ₹40,000");
  const [designNotes, setDesignNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          arabic_calligraphy_text: arabicText,
          personalized_names: personalizedNames,
          frame_size: frameSize,
          frame_finish: frameFinish,
          budget_range: budgetRange,
          design_notes: designNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit commission request");
      }
      setSubmittedRef(data.request_number);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      {/* Header */}
      <section className="bg-[#000000] text-[#FFFFFF] border-b border-white/15">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              Bespoke Calligraphy Studio
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl font-normal leading-tight">
              YOUR SPACE. YOUR STORY. YOUR ART.
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF]/80 max-w-xl leading-relaxed font-light">
              Commission custom Arabic calligraphy, personalized family names,
              architectural frame sizes, and private-residence monochrome pieces
              crafted with master calligraphers.
            </p>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/3] border border-white/15 bg-[#111111] overflow-hidden">
            <Image
              src="/images/custom-atelier.jpg"
              alt="Custom Islamic Calligraphy Atelier"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Commission Form */}
      <section className="mx-auto max-w-[1100px] px-4 sm:px-8 py-16 sm:py-24">
        {submittedRef ? (
          <div className="border border-[#000000] bg-[#F8F8F8] p-10 sm:p-14 text-center space-y-6">
            <div className="mx-auto h-12 w-12 bg-[#000000] text-[#FFFFFF] flex items-center justify-center">
              <Check className="h-6 w-6" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#888888]">
              Commission Registered
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl">
              Atelier Reference: {submittedRef}
            </h2>
            <p className="text-sm text-[#111111]/80 max-w-lg mx-auto leading-relaxed">
              Our lead calligrapher and interior framing specialist will review
              your brief and share initial composition proofs &amp; sizing
              guidance within 24 hours via email and WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setDesignNotes("");
              }}
              className="inline-flex items-center gap-2 bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
            >
              <span>Submit Another Commission</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="border-b border-[#E5E5E5] pb-6">
              <h2 className="font-editorial text-3xl">
                Commission Brief &amp; Specifications
              </h2>
              <p className="text-xs sm:text-sm text-[#888888] mt-2">
                Include your preferred Quranic verse, Arabic phrase, family
                names, or wall measurements.
              </p>
            </div>

            {error && (
              <div className="border border-[#000000] bg-[#F8F8F8] p-4 text-xs text-[#000000]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Amina Al-Mansoor"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="amina@residence.com"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Custom Arabic Calligraphy / Quranic Verse
                </label>
                <input
                  type="text"
                  value={arabicText}
                  onChange={(e) => setArabicText(e.target.value)}
                  placeholder="e.g. Ayatul Kursi, Surah Ar-Rahman, or custom Dua"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Personalized Names / Wedding Date
                </label>
                <input
                  type="text"
                  value={personalizedNames}
                  onChange={(e) => setPersonalizedNames(e.target.value)}
                  placeholder="e.g. Tariq & Layla · Est. 2026"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Frame Size *
                </label>
                <select
                  value={frameSize}
                  onChange={(e) => setFrameSize(e.target.value)}
                  className="w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                >
                  {FRAME_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Monochrome Finish
                </label>
                <select
                  value={frameFinish}
                  onChange={(e) => setFrameFinish(e.target.value)}
                  className="w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                >
                  {FINISHES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                  Estimated Commission Budget
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                >
                  <option>₹12,000 – ₹20,000</option>
                  <option>₹20,000 – ₹40,000</option>
                  <option>₹40,000 – ₹80,000</option>
                  <option>₹80,000+ (Architectural Suite)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                Interior Context &amp; Design Notes *
              </label>
              <textarea
                required
                rows={4}
                value={designNotes}
                onChange={(e) => setDesignNotes(e.target.value)}
                placeholder="Describe your wall color, lighting, preferred script (Thuluth, Kufic, Diwani), or architectural layout..."
                className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-[#E5E5E5]">
              <p className="text-xs text-[#888888]">
                Includes two complimentary digital calligraphic proofs prior to
                archival framing.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-3 bg-[#000000] text-[#FFFFFF] px-10 py-4 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#111111] disabled:opacity-50"
              >
                <span>
                  {submitting ? "Submitting Brief..." : "Submit Custom Brief"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
