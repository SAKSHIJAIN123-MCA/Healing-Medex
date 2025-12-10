"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation } from "swiper/modules"
import "swiper/css"
import "swiper/css/navigation"
import { Star } from "lucide-react"

interface Product {
  _id: string
  title: string
  slug: string
  price: number
  image: string
  features?: {
    isBestseller?: boolean
  }
  rating?: number
  reviewCount?: number
}

const defaultProducts = [
  {
    _id: "1",
    title: "Sildigra 250mg Sildenafil Tablets",
    slug: "sildigra-250mg",
    price: 60,
    image: "/sildigra-tablet-package.jpg",
    rating: 5,
    reviewCount: 180,
  },
]

const formatCurrency = (price: number) => `$${price.toFixed(2)}`

export function BestSellingProducts() {
  const [products, setProducts] = useState<Product[]>(defaultProducts)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/products?isBestseller=true&limit=12")
        const data = await res.json()

        if (data.products && data.products.length > 0) {
          setProducts(data.products)
        }
      } catch (error) {
        console.error("Failed to fetch bestseller products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBestsellers()
  }, [])

  const renderStars = (rating = 5) => {
    return (
      <div className="flex gap-1">
        {[...Array(Math.floor(rating))].map((_, i) => (
          <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
        ))}
        {rating % 1 !== 0 && <Star size={16} className="fill-yellow-400 text-yellow-400 opacity-50" />}
      </div>
    )
  }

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
            price: product.price,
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
    <section className="w-full py-12 px-4 md:px-8">
      <ToastContainer />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-12 justify-center">
          <div className="h-px bg-gray-300 flex-1"></div>
          <h2 className="text-3xl font-bold text-gray-800 text-center whitespace-nowrap">BEST SELLING PRODUCTS</h2>
          <div className="h-px bg-gray-300 flex-1"></div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading bestsellers...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No bestselling products available</p>
          </div>
        ) : (
          <Swiper
            modules={[Navigation]}
            navigation
            spaceBetween={16}
            slidesPerView={1}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
            }}
            className="px-6 pb-4"
          >
            {products.map((product) => (
              <SwiperSlide key={product._id}>
                <div className="bg-white p-4 flex flex-col justify-between rounded-lg shadow-sm hover:shadow-lg transition-shadow h-full">
                  {/* Product Image */}
                  <Link href={`/products/${product.slug}`}>
                    <div className="mb-4 flex justify-center h-32 bg-gray-100 rounded-md items-center cursor-pointer hover:bg-gray-200 transition-colors">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.title}
                        className="h-28 w-auto object-cover"
                      />
                    </div>
                  </Link>

                  {/* Product Name */}
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="font-semibold text-sm line-clamp-2 mb-2 text-gray-900 cursor-pointer hover:text-blue-600">
                      {product.title}
                    </h3>
                  </Link>

                  {/* Price */}
                  <div className="text-xs font-bold text-[#45D1B6]">${product.price.toFixed(2)} / pill</div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => addToCart(product)}
                    className=" pt-2 mt-4 w-full text-white py-2 rounded cursor-pointer transition-all hover:shadow-md active:scale-95"
                    style={{ backgroundColor: "#289FE2" }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#6d4103")}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#289FE2")}
                  >
                    ADD TO CART
                  </button>
                </div>
              </SwiperSlide>
            ))}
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
