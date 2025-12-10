"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Image from "next/image";

interface BannerData {
  image: string;
  link?: string;
}

// Default banners with internal links
const defaultBanners: BannerData[] = [
  {
    image: "/banner1.png",
    link: "/categories/anti-cancer",
  },
  {
    image: "/banner2.png",
    link: "/categories/anti-hiv",
  },
  {
    image: "/banner3.png",
    link: "/categories/personal-care",
  },
  {
    image: "/banner4.png",
    link: "/products/sexual-health",
  },
];

export default function BannerCarousel() {
  const [banners, setBanners] = useState<BannerData[]>(defaultBanners);
  const router = useRouter();

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch("/api/admin/banners", { cache: "no-store" });
        const data = await res.json();

        if (Array.isArray(data.banners) && data.banners.length > 0) {
          setBanners(
            data.banners.map((b: { image: string; link?: string }) => ({
              image: b.image,
              link: b.link,
            }))
          );
        } else {
          setBanners(defaultBanners);
        }
      } catch (error) {
        console.error("Failed to fetch banners:", error);
        setBanners(defaultBanners);
      }
    };

    fetchBanners();
  }, []);

  const handleBannerClick = (banner: BannerData) => {
    if (banner.link) {
      // Check if it's an external link (starts with http/https)
      if (
        banner.link.startsWith("http://") ||
        banner.link.startsWith("https://")
      ) {
        window.open(banner.link, "_blank", "noopener,noreferrer");
      } else {
        // Internal link - use Next.js router
        router.push(banner.link);
      }
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 md:px-10 py-5 relative bg-white">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        slidesPerView={1.2}
        spaceBetween={10}
        navigation
        pagination={{ clickable: true }}
        loop
        autoplay={{
          delay: 2000,
          disableOnInteraction: false,
        }}
        breakpoints={{
          640: {
            slidesPerView: 1.5,
            spaceBetween: 15,
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 15,
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 20,
          },
        }}
        className="banner-swiper"
      >
        {banners.map((banner, index) => (
          <SwiperSlide key={index}>
            <div
              className={`rounded-lg overflow-hidden shadow ${
                banner.link
                  ? "cursor-pointer hover:shadow-lg transition-shadow"
                  : ""
              }`}
              onClick={() => handleBannerClick(banner)}
              role={banner.link ? "button" : undefined}
              tabIndex={banner.link ? 0 : undefined}
              onKeyDown={(e) => {
                if (banner.link && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleBannerClick(banner);
                }
              }}
            >
              <Image
                src={banner.image || "/placeholder.svg"}
                alt={`Banner ${index + 1}`}
                width={500}
                height={250}
                className="w-[600px] sm:w-[700px] h-[200px] sm:h-[220px] md:h-[250px]"
              />

              {banner.link && (
                <div className="absolute inset-0 bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                  <div className="opacity-0 hover:opacity-100 transition-opacity duration-200">
                    <svg
                      className="w-8 h-8 text-white drop-shadow-lg"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
