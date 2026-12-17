import Image from "next/image";
import { Star } from "lucide-react";
import type { Review } from "@/types/database";

interface TestimonialsSectionProps {
  reviews: Review[];
}

export function TestimonialsSection({ reviews }: TestimonialsSectionProps) {
  return (
    <section className="bg-[#FFFFFF] text-[#000000] py-20 lg:py-28 border-b border-[#E5E5E5]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Collectors &amp; Residences
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-normal">
            In Private Spaces Worldwide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {reviews.slice(0, 4).map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-6"
            >
              <div className="space-y-4">
                {review.image_url && (
                  <div className="relative aspect-[16/10] w-full bg-[#F8F8F8] overflow-hidden border border-[#E5E5E5]">
                    <Image
                      src={review.image_url}
                      alt={`Artwork installed for ${review.author_name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center gap-1">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-[#000000] text-[#000000]"
                    />
                  ))}
                </div>

                {review.title && (
                  <h3 className="font-editorial text-xl text-[#000000]">
                    &ldquo;{review.title}&rdquo;
                  </h3>
                )}

                <p className="text-xs sm:text-sm text-[#111111]/80 leading-relaxed">
                  {review.comment}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#E5E5E5] flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#000000]">
                    {review.author_name}
                  </p>
                  {review.author_location && (
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#888888] mt-0.5">
                      {review.author_location}
                    </p>
                  )}
                </div>
                <span className="text-[9px] uppercase tracking-[0.2em] border border-[#E5E5E5] px-2 py-0.5 text-[#888888]">
                  Verified
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
