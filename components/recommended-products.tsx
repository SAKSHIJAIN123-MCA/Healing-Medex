"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/components/context/CartContext"

interface Product {
  _id: string
  title: string
  slug: string
  price: number
  image: string
  category_id: { _id: string; name: string }
}

interface RecommendedProductsProps {
  categoryId: string
  currentProductId: string
}

export default function RecommendedProducts({ categoryId, currentProductId }: RecommendedProductsProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products?category=${categoryId}`)
        if (!response.ok) throw new Error("Failed to fetch products")
        const data = await response.json()

        const filtered = data.products.filter((p: Product) => p._id !== currentProductId).slice(0, 6)

        setProducts(filtered)
      } catch (error) {
        console.error("Error fetching recommended products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendedProducts()
  }, [categoryId, currentProductId])

  const handleAddToCart = async (e: React.MouseEvent, product: Product) => {
    e.preventDefault()
    await addToCart({
      _id: product._id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      image: product.image,
    })
  }

  if (loading || products.length === 0) {
    return null
  }

  return (
    <div className="mt-16 py-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">Recommended Products</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Link key={product._id} href={`/products/${product.slug}`}>
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
              <CardContent className="p-0">
                {/* Product Image */}
                <div className="relative w-full h-60 bg-gray-200 overflow-hidden">
                  <img
                    src={
                      product.image || "/placeholder.svg?height=200&width=300&query=medication" || "/placeholder.svg"
                    }
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">{product.category_id?.name}</p>
                  <h3 className="font-semibold text-foreground line-clamp-2 mb-2 hover:text-[#45D1B6]">
                    {product.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-[#45D1B6]">${product.price.toLocaleString()} / pill</div>
                    <Button
                      size="sm"
                      className="bg-[#45D1B6] text-white hover:bg-[#3bb8a0]"
                      onClick={(e) => handleAddToCart(e, product)}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
