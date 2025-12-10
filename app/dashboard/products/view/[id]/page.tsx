"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface Variation {
  package: string
  perTablet: number
  quantity: number
  savings: number
  price: number
}

interface Product {
  _id: string
  title: string
  description: string
  price: number
  image: string
  category_id: { name: string }
  brand_id: { name: string }
  status: string
  features: {
    isNewArrival: boolean
    isTopProduct: boolean
    isBestseller: boolean
  }
  variations: Variation[]
}

export default function ViewProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/admin/products/${productId}`)
        const data = await response.json()
        setProduct(data)
      } catch (error) {
        console.error("Error fetching product:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [productId])

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!product) {
    return <div className="flex items-center justify-center h-screen">Product not found</div>
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/products">
          <Button variant="ghost" size="sm" className="bg-[#45D1B6] text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Product Image */}
          <Card>
            <CardContent className="pt-6">
              <img
                src={product.image || "/placeholder.svg"}
                alt={product.title}
                className="w-full h-96 object-cover rounded-lg"
              />
            </CardContent>
          </Card>

          {/* Product Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground">{product.description}</p>
            </CardContent>
          </Card>

          {/* Variations */}
          {product.variations && product.variations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Variations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-2">Package</th>
                        <th className="text-left py-2 px-2">Per Tablet</th>
                        <th className="text-left py-2 px-2">Quantity</th>
                        <th className="text-left py-2 px-2">Savings</th>
                        <th className="text-left py-2 px-2">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.variations.map((variation, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 px-2">{variation.package}</td>
                          <td className="py-2 px-2">${variation.perTablet.toFixed(2)}</td>
                          <td className="py-2 px-2">{variation.quantity}</td>
                          <td className="py-2 px-2">${variation.savings.toFixed(2)}</td>
                          <td className="py-2 px-2">${variation.price.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{product.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="text-2xl font-bold">${product.price.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                    product.status === "live" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {product.status}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Category & Brand */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <p className="font-medium">{product.category_id?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Brand</p>
                <p className="font-medium">{product.brand_id?.name || "N/A"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={product.features?.isNewArrival} disabled className="w-4 h-4" />
                <label className="text-sm">New Arrival</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={product.features?.isTopProduct} disabled className="w-4 h-4" />
                <label className="text-sm">Top Product</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={product.features?.isBestseller} disabled className="w-4 h-4" />
                <label className="text-sm">Bestseller</label>
              </div>
            </CardContent>
          </Card>

          {/* Edit Button */}
          <Link href={`/dashboard/products/edit/${product._id}`}>
            <Button className="w-full bg-[#45D1B6] text-white">Edit Product</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
