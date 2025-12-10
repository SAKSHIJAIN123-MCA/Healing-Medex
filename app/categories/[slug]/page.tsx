"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import { useParams } from "next/navigation"
import { useCart } from "@/components/context/CartContext"

interface Category {
  _id: string
  name: string
  slug?: string
}

interface Product {
  _id: string
  title: string
  slug: string
  price: number
  image: string
  category_id: { _id: string; name: string }
}

export default function CategoryProductsPage() {
  const params = useParams()
  const categorySlug = params.slug as string

  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryName, setCategoryName] = useState("Category")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(1000)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const { addToCart } = useCart()
  const PRODUCTS_PER_PAGE = 10

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      setIsLoading(true)
      setError(null)
      try {
        // Fetch categories for sidebar filter
        const catRes = await fetch("/api/categories")
        const catData = await catRes.json()
        setCategories(catData)

        // Fetch products for the current category
        const res = await fetch(`/api/category/${categorySlug}`)

        if (!res.ok) {
          throw new Error(`Failed to fetch products for category: ${res.status}`)
        }

        const data = await res.json()

        if (data.products && Array.isArray(data.products)) {
          setAllProducts(data.products)
          setProducts(data.products)
          setCategoryName(data.categoryName || categorySlug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()))

          // Set initial category filter to current category
          if (data.currentCategoryId) {
            setSelectedCategory(data.currentCategoryId)
          }

          // Calculate max price from products
          if (data.products.length > 0) {
            const maxProductPrice = Math.max(...data.products.map((p: Product) => p.price))
            setMaxPrice(Math.ceil(maxProductPrice / 100) * 100)
          }
        } else {
          console.error("Invalid data structure:", data)
          setError("Invalid data received from server")
          setProducts([])
        }
      } catch (error) {
        console.error("Failed to fetch products for category:", error)
        setError("Failed to load products for this category.")
        setProducts([])
      } finally {
        setIsLoading(false)
      }
    }

    if (categorySlug) {
      fetchCategoryProducts()
    }
  }, [categorySlug])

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

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="text-center py-10">
          <h1 className="text-4xl font-bold text-black">{categoryName} Collection</h1>
        </div>
        <div className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-500" />
          <p className="mt-4 text-gray-500">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{categoryName} Collection</h1>
          <p className="text-muted-foreground">Explore our exquisite collection of {categoryName.toLowerCase()}</p>
        </div>

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded mb-6">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Price Range & Categories */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="pt-6">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4 text-foreground">Price Range</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        From ${minPrice.toLocaleString()}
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
                      <Link key={category._id} href={`/categories/${category.slug || category._id}`}>
                        <button
                          onClick={() => handleCategoryFilter(category._id)}
                          className={`w-full text-left px-4 py-3 mt-2 rounded-lg transition-colors ${
                            selectedCategory === category._id
                              ? "bg-[#45D1B6] text-white"
                              : "bg-gray-100 text-foreground hover:bg-gray-200"
                          }`}
                        >
                          {category.name}
                        </button>
                      </Link>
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
                          <div className="relative w-full h-60 bg-gray-200 overflow-hidden">
                            <img
                              src={product.image || "/placeholder.svg?height=200&width=300&query=medication"}
                              alt={product.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </div>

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
