"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation } from "swiper/modules"
import "swiper/css"
import "swiper/css/navigation"

interface Product {
  _id: string
  title: string
  slug: string
  price: number | string
  image: string
  features?: {
    isNewArrival?: boolean
  }
}

const defaultProducts = [
  {
    _id: "1",
    title: "Charcoal Detox Deep Cleansing Soap Bar",
    slug: "charcoal-detox-soap",
    price: 144,
    image: "/charcoal.avif",
  },
]

function generateSlugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
}

const formatCurrency = (price: number | string) => {
  if (typeof price === "string") {
    price = Number.parseFloat(price)
  }
  return `₹${price.toFixed(2)}`
}

export default function NewArrival() {
  const [products, setProducts] = useState<Product[]>(defaultProducts)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/products?isNewArrival=true&limit=12")
        const data = await res.json()

        if (data.products && data.products.length > 0) {
          setProducts(data.products)
        }
      } catch (error) {
        console.error("Failed to fetch new arrival products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchNewArrivals()
  }, [])

  const addToCart = async (product: Product) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
          product: {
            _id: product._id,
            title: product.title,
            slug: product.slug,
            price: typeof product.price === "string" ? Number.parseFloat(product.price) : product.price,
            image: product.image,
          },
        }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(`${product.title} added to cart!`, {
          position: "bottom-right",
        })
      } else {
        toast.error(data.error || "Failed to add to cart", {
          position: "bottom-right",
        })
      }
    } catch (err) {
      toast.error("Something went wrong!", {
        position: "bottom-right",
      })
    }
  }

  return (
    <section className="relative bg-white w-full py-6">
      <div className="container mx-auto px-4">
        <ToastContainer />
        <h2 className="text-3xl font-bold text-center mb-5 text-balance text-gray-800">NEW ARRIVALS</h2>

        <div className="flex justify-end pr-8 mb-6">
          <Link href="/products" className="font-medium text-sm" style={{ color: "#45D1B6" }}>
            View All
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading new arrivals...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No new arrival products available</p>
          </div>
        ) : (
          <Swiper
            modules={[Navigation]}
            navigation
            spaceBetween={16}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
              1280: { slidesPerView: 5 },
            }}
            className="px-6 pb-4"
          >
            {products.map((item) => {
              const productSlug = item.slug || generateSlugFromTitle(item.title)
              return (
                <SwiperSlide key={item._id}>
                  <div className="bg-white p-3 flex flex-col justify-between rounded-lg shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md h-full">
                    <Link href={`/products/${productSlug}`}>
                      <div className="my-3 h-[160px] flex items-center justify-center cursor-pointer transition-transform duration-200 ease-out hover:scale-105">
                        <Image
                          src={
                            item.image ||
                            "/placeholder.svg?height=140&width=140&query=product%20image" ||
                            "/placeholder.svg" ||
                            "/placeholder.svg"
                          }
                          alt={item.title}
                          width={160}
                          height={140}
                          className="object-contain"
                        />
                      </div>
                    </Link>

                    <Link href={`/products/${productSlug}`}>
                      <h3 className="font-semibold text-sm line-clamp-2 mb-2 text-gray-900 cursor-pointer hover:text-blue-600">
                        {item.title}
                      </h3>
                    </Link>

                    {/* Price */}
                  <div className="text-xs font-bold text-[#45D1B6]">${item.price.toFixed(2)} / pill</div>

                    <button
                      onClick={() => addToCart(item)}
                      className="mt-3 w-full text-white py-1.5 rounded cursor-pointer transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2"
                      style={{ backgroundColor: "#289FE2" }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#6d4103")}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#289FE2")}
                    >
                      ADD
                    </button>
                  </div>
                </SwiperSlide>
              )
            })}
          </Swiper>
        )}
      </div>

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
