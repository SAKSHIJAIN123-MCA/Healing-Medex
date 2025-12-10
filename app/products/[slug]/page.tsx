"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/app/hooks/use-toast"
import { Star, ShoppingCart } from "lucide-react"
import { useCart } from "@/components/context/CartContext"
import RecommendedProducts from "@/components/recommended-products"
import EnquiryModal from "@/components/enquiry-modal"

interface Variation {
  _id?: string
  package: string
  perTablet: number
  quantity: number
  savings: number
  price: number
}

interface Review {
  _id?: string
  name: string
  email: string
  rating: number
  comment: string
  createdAt: string
}

interface Product {
  _id: string
  title: string
  slug: string
  description: string
  price: number
  image: string
  category_id: { _id: string; name: string }
  variations: Variation[]
  reviews: Review[]
}

export default function ProductDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const { toast } = useToast()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"description" | "reviews">("description")
  const [selectedQuantities, setSelectedQuantities] = useState<{
    [key: number]: number
  }>({})
  const [submittingReview, setSubmittingReview] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false)

  // Review form state
  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    rating: "5",
    comment: "",
  })

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products/${slug}`)
        if (!response.ok) throw new Error("Failed to fetch product")
        const data = await response.json()
        setProduct(data)

        // Initialize selected quantities
        const initialQuantities: { [key: number]: number } = {}
        data.variations.forEach((_: any, index: number) => {
          initialQuantities[index] = 1
        })
        setSelectedQuantities(initialQuantities)
      } catch (error) {
        console.error("Error fetching product:", error)
        toast({
          title: "Error",
          description: "Failed to load product",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [slug, toast])

  const handleAddToCart = async (variationIndex: number) => {
    if (product) {
      const quantity = selectedQuantities[variationIndex] || 1
      const selectedVariation = product.variations[variationIndex]

      setAddingToCart(true)
      try {
        await addToCart(
          {
            _id: product._id,
            title: product.title,
            slug: product.slug,
            price: product.price,
            image: product.image,
            description: product.description,
          },
          quantity,
          selectedVariation,
        )
      } catch (error) {
        console.error("Error adding to cart:", error)
      } finally {
        setAddingToCart(false)
      }
    }
  }

  const handleSendEnquiry = () => {
    setIsEnquiryModalOpen(true)
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!reviewForm.name || !reviewForm.email || !reviewForm.comment) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmittingReview(true)
      const response = await fetch(`/api/products/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm),
      })

      if (!response.ok) throw new Error("Failed to submit review")

      const updatedProduct = await response.json()
      setProduct(updatedProduct)

      setReviewForm({
        name: "",
        email: "",
        rating: "5",
        comment: "",
      })

      toast({
        title: "Success",
        description: "Review added successfully",
      })
    } catch (error) {
      console.error("Error submitting review:", error)
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      })
    } finally {
      setSubmittingReview(false)
    }
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={16} className={i <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
        ))}
      </div>
    )
  }

  const averageRating =
    product && product.reviews.length > 0
      ? (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
      : 0

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!product) {
    return <div className="flex items-center justify-center min-h-screen">Product not found</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="mb-8 text-sm text-muted-foreground">
          <span>
            Home / {product.category_id?.name} / {product.title}
          </span>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left - Product Image */}
          <div className="flex items-center justify-center bg-white rounded-lg p-4">
            <img
              src={product.image || "/placeholder.svg?height=500&width=500&query=medication" || "/placeholder.svg"}
              alt={product.title}
              className="w-full max-h-96 object-contain"
            />
          </div>

          {/* Right - Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{product.title}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {renderStars(Math.round(Number.parseFloat(averageRating as string)))}
                </div>
                <span className="text-sm text-muted-foreground">({product.reviews.length} customer reviews)</span>
              </div>
            </div>

            <div>
              <p className="text-3xl font-bold text-[#45D1B6]">${product.price.toFixed(2)} / pill</p>
            </div>

            {/* Variations Table */}
            {product.variations && product.variations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-2">Pack Size</th>
                          <th className="text-left py-2 px-2">Price</th>
                          <th className="text-left py-2 px-2">Price / Unit</th>
                          <th className="text-left py-2 px-2">Quantity</th>
                          <th className="text-left py-2 px-2">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {product.variations.map((variation, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-2 font-medium">{variation.package}</td>
                            <td className="py-3 px-2 font-bold text-[#45D1B6]">${variation.price.toFixed(2)}</td>
                            <td className="py-3 px-2">${variation.perTablet.toFixed(2)}/unit</td>
                            <td className="py-3 px-2">
                              <Select
                                value={(selectedQuantities[index] || 1).toString()}
                                onValueChange={(val) =>
                                  setSelectedQuantities({
                                    ...selectedQuantities,
                                    [index]: Number(val),
                                  })
                                }
                              >
                                <SelectTrigger className="w-20">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  {Array.from({ length: variation.quantity }, (_, i) => i + 1).map((qty) => (
                                    <SelectItem key={qty} value={qty.toString()}>
                                      {qty}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-3 px-2">
                              <Button
                                size="sm"
                                className="bg-[#45D1B6] text-white hover:bg-[#3bb8a0]"
                                onClick={() => handleAddToCart(index)}
                                disabled={addingToCart}
                              >
                                <ShoppingCart className="w-4 h-4 mr-1" />
                                {addingToCart ? "Adding..." : "Add"}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Send Inquiry Button */}
            <Button
              size="lg"
              className="w-full bg-[#45D1B6] text-white hover:bg-[#3bb8a0] py-6 text-base"
              onClick={handleSendEnquiry}
            >
              Send Enquiry
            </Button>
          </div>
        </div>

        {/* Tabs - Description & Reviews */}
        <div className="bg-white rounded-lg">
          {/* Tab Navigation */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("description")}
              className={`px-6 py-4 font-semibold border-b-2 transition-colors ${
                activeTab === "description"
                  ? "border-[#45D1B6] text-[#45D1B6]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-6 py-4 font-semibold border-b-2 transition-colors ${
                activeTab === "reviews"
                  ? "border-[#45D1B6] text-[#45D1B6]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Reviews ({product.reviews.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "description" ? (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">Product Description</h3>
                <p className="text-foreground whitespace-pre-wrap leading-relaxed">{product.description}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left - Review Form */}
                <div className="lg:col-span-1">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Leave a Review</h3>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={reviewForm.name}
                        onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                        placeholder="Your name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={reviewForm.email}
                        onChange={(e) =>
                          setReviewForm({
                            ...reviewForm,
                            email: e.target.value,
                          })
                        }
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="rating">Rating</Label>
                      <Select
                        value={reviewForm.rating}
                        onValueChange={(val) => setReviewForm({ ...reviewForm, rating: val })}
                      >
                        <SelectTrigger id="rating">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5 Stars - Excellent</SelectItem>
                          <SelectItem value="4">4 Stars - Good</SelectItem>
                          <SelectItem value="3">3 Stars - Average</SelectItem>
                          <SelectItem value="2">2 Stars - Poor</SelectItem>
                          <SelectItem value="1">1 Star - Very Poor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="comment">Comment</Label>
                      <Textarea
                        id="comment"
                        value={reviewForm.comment}
                        onChange={(e) =>
                          setReviewForm({
                            ...reviewForm,
                            comment: e.target.value,
                          })
                        }
                        placeholder="Share your experience with this product"
                        rows={4}
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full bg-[#45D1B6] text-white hover:bg-[#3bb8a0]"
                    >
                      {submittingReview ? "Submitting..." : "Submit Review"}
                    </Button>
                  </form>
                </div>

                {/* Right - Reviews List */}
                <div className="lg:col-span-2">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Customer Reviews</h3>
                  {product.reviews.length === 0 ? (
                    <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                  ) : (
                    <div className="space-y-4">
                      {product.reviews.map((review, index) => (
                        <Card key={index}>
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-semibold text-foreground">{review.name}</p>
                                <div className="flex gap-1 mt-1">{renderStars(review.rating)}</div>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <p className="text-foreground whitespace-pre-wrap">{review.comment}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {product && <RecommendedProducts categoryId={product.category_id._id} currentProductId={product._id} />}
      </div>

      <EnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        productId={product?._id || ""}
        productName={product?.title || ""}
      />
    </div>
  )
}
