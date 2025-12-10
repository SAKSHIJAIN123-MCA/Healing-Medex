"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react"
import { useCart } from "@/components/context/CartContext"

interface Category {
  _id: string
  name: string
}

interface Product {
  _id: string
  title: string
  slug: string
  price: number
  image: string
  category_id: { _id: string; name: string }
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(1000)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const { addToCart } = useCart()
  const PRODUCTS_PER_PAGE = 10

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch categories
        const catRes = await fetch("/api/categories")
        const catData = await catRes.json()
        setCategories(catData)

        // Fetch products
        const prodRes = await fetch("/api/products")
        const prodData = await prodRes.json()
        setAllProducts(prodData.products)
        setProducts(prodData.products)

        if (prodData.products.length > 0) {
          const maxProductPrice = Math.max(...prodData.products.map((p: Product) => p.price))
          setMaxPrice(Math.ceil(maxProductPrice / 100) * 100)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const applyFilters = (categoryId: string, priceMin: number) => {
    let filtered = allProducts

    if (categoryId) {
      filtered = filtered.filter((product) => product.category_id._id === categoryId)
    }

    filtered = filtered.filter((product) => product.price >= priceMin)

    setProducts(filtered)
    setCurrentPage(1)
  }

  const handleCategoryFilter = (categoryId: string) => {
    setSelectedCategory(categoryId)
    applyFilters(categoryId, minPrice)
  }

  const handlePriceChange = (value: number) => {
    setMinPrice(value)
    applyFilters(selectedCategory, value)
  }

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

  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE)
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE
  const endIndex = startIndex + PRODUCTS_PER_PAGE
  const currentProducts = products.slice(startIndex, endIndex)

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Products</h1>
          <p className="text-muted-foreground">Browse our collection of medications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Categories & Price */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="pt-6">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4 text-foreground">Price Range</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Price: ${minPrice.toLocaleString()}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max={maxPrice}
                        value={minPrice}
                        onChange={(e) => handlePriceChange(Number.parseInt(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>

                  
                  </div>
                </div>

                <div className="border-t border-gray-400 pt-6">
                  <h2 className="text-lg font-semibold mb-4 text-foreground">Product Categories</h2>
                  <div className="space-y-2">
                    <button
                      onClick={() => handleCategoryFilter("")}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                        selectedCategory === ""
                          ? "bg-[#45D1B6] text-white"
                          : "bg-gray-100 text-foreground hover:bg-gray-200"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category._id}
                        onClick={() => handleCategoryFilter(category._id)}
                        className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                          selectedCategory === category._id
                            ? "bg-[#45D1B6] text-white"
                            : "bg-gray-100 text-foreground hover:bg-gray-200"
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Content - Products Grid */}
          <div className="lg:col-span-3">
            {products.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found in this price range</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentProducts.map((product) => (
                    <Link key={product._id} href={`/products/${product.slug}`}>
                      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                        <CardContent className="p-0">
                          {/* Product Image */}
                          <div className="relative w-full h-60 bg-gray-200 overflow-hidden">
                            <img
                              src={product.image || "/placeholder.svg?height=200&width=300&query=medication"}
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
                              <div className="text-xs font-bold text-[#45D1B6]">
                                ${product.price.toLocaleString()} / pill
                              </div>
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

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-12">
                    <Button
                      variant="outline"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="flex items-center gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          onClick={() => setCurrentPage(page)}
                          className={currentPage === page ? "bg-[#45D1B6] text-white" : ""}
                        >
                          {page}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="flex items-center gap-2"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
