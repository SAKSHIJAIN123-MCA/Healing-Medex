"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation } from "swiper/modules"
import "swiper/css"
import "swiper/css/navigation"

interface Brand {
  name: string
  image: string
  bgColor?: string
}

const defaultBrands: Brand[] = [
  { name: "NIVEA", image: "/Nivea-logo.png", bgColor: "bg-white" },
  { name: "AVEENO", image: "/aveeno.webp", bgColor: "bg-white" },
  { name: "VOLINI", image: "/volini.webp", bgColor: "bg-white" },
  { name: "REVITAL", image: "/revital logo.webp", bgColor: "bg-white" },
  { name: "MAMYPOKO", image: "/mamy.webp", bgColor: "bg-white" },
  { name: "FAST&UP", image: "/fast.webp", bgColor: "bg-white" },
]

export default function ShopByBrand() {
  const [brands, setBrands] = useState<Brand[]>(defaultBrands)

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await fetch("/api/admin/brands", { cache: "no-store" })
        const data = await res.json()

        if (Array.isArray(data.brands) && data.brands.length > 0) {
          setBrands(data.brands)
        } else {
          setBrands(defaultBrands)
        }
      } catch (error) {
        console.error("Failed to fetch brands:", error)
        setBrands(defaultBrands)
      }
    }

    fetchBrands()
  }, [])

  return (
    <section className="relative bg-white py-6 px-4 sm:px-6 md:px-8">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-800">
        SHOP BY BRAND
      </h2>

      <Swiper
        modules={[Navigation]}
        navigation
        spaceBetween={16}
        slidesPerView={2}
        breakpoints={{
          640: { slidesPerView: 3 },
          1024: { slidesPerView: 4 },
          1280: { slidesPerView: 6 },
        }}
        className="px-2 sm:px-6 py-2"
      >
        {brands.map((brand, index) => (
          <SwiperSlide key={index}>
            <div className="flex flex-col items-center w-full">
              <div className={`rounded-xl w-full h-[100px] sm:h-[120px] flex items-center justify-center ${brand.bgColor || "bg-white"}`}>
                <Image
                  src={brand.image || "/placeholder.svg"}
                  alt={brand.name}
                  width={170}
                  height={120}
                  className="object-contain w-auto h-full"
                />
              </div>
              <p className="text-sm text-center mt-2 font-medium tracking-wider text-gray-800">
                {brand.name}
              </p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <style jsx>{`
        :global(.swiper-button-next),
        :global(.swiper-button-prev) {
          background-color: rgba(136, 82, 4, 0.8);
          color: white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        :global(.swiper-button-next:after),
        :global(.swiper-button-prev:after) {
          font-size: 18px;
        }
        :global(.swiper-button-next:hover),
        :global(.swiper-button-prev:hover) {
          background-color: rgba(136, 82, 4, 1);
        }
      `}</style>
    </section>
  )
}
