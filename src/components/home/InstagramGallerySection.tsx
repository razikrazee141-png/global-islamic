import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const GALLERY_POSTS = [
  {
    src: "/images/hero-interior.jpg",
    caption: "Ayatul Kursi · Riyadh Residence",
  },
  {
    src: "/images/allah-muhammad-diptych.jpg",
    caption: "Sacred Kufic Diptych · London",
  },
  {
    src: "/images/surah-fatiha-frame.jpg",
    caption: "Surah Al-Fatiha · Noir Linen Study",
  },
  {
    src: "/images/quranic-triptych.jpg",
    caption: "Sabr & Shukr Triptych · Dubai",
  },
  {
    src: "/images/islamic-decor-sculpture.jpg",
    caption: "Al-Mizan Relief · Architectural Console",
  },
  {
    src: "/images/custom-atelier.jpg",
    caption: "Inside the Global Islamic Atelier",
  },
];

export function InstagramGallerySection() {
  return (
    <section className="bg-[#F8F8F8] text-[#000000] py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              @globalislamic.atelier
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal mt-2">
              Interior Curations &amp; Journal
            </h2>
          </div>

          <a
            href="https://instagram.com/globalislamic.atelier"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#000000] border-b border-[#000000] pb-1 w-fit hover:text-[#888888] hover:border-[#888888] transition-colors"
          >
            <span>Follow on Instagram</span>
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {GALLERY_POSTS.map((post) => (
            <a
              key={post.caption}
              href="https://instagram.com/globalislamic.atelier"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square bg-[#FFFFFF] border border-[#E5E5E5] overflow-hidden"
            >
              <Image
                src={post.src}
                alt={post.caption}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-[#000000]/0 group-hover:bg-[#000000]/55 transition-colors flex items-end p-3">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#FFFFFF] opacity-0 group-hover:opacity-100 transition-opacity">
                  {post.caption}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
