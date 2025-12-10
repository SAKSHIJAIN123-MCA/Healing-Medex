"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/app/hooks/use-toast"
import { Trash2, Plus } from "lucide-react"

interface Category {
  _id: string
  name: string
}

interface Brand {
  _id: string
  name: string
}

interface Variation {
  package: string
  perTablet: number
  quantity: number
  savings: number
  price: number
}

interface ProductFormProps {
  productId?: string
}

export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)

  // Form State
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [image, setImage] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [brandId, setBrandId] = useState("")
  const [status, setStatus] = useState("draft")
  const [features, setFeatures] = useState({
    isNewArrival: false,
    isTopProduct: false,
    isBestseller: false,
  })
  const [variations, setVariations] = useState<Variation[]>([])

  // Fetch categories, brands, and existing product (if editing)
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const catRes = await fetch("/api/categories")
        const catData = await catRes.json()
        setCategories(catData)

        // Fetch brands
        const brandRes = await fetch("/api/brands")
        const brandData = await brandRes.json()
        setBrands(brandData.brands || [])

        // If editing, fetch product details
        if (productId) {
          const productRes = await fetch(`/api/admin/products/${productId}`)
          const product = await productRes.json()

          setTitle(product.title)
          setDescription(product.description)
          setPrice(product.price)
          setImage(product.image)
          setCategoryId(product.category_id._id)
          setBrandId(product.brand_id._id)
          setStatus(product.status)
          setFeatures(product.features)
          setVariations(product.variations)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        toast({
          title: "Error",
          description: "Failed to load data",
          variant: "destructive",
        })
      }
    }

    fetchData()
  }, [productId, toast])

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setImageLoading(true)
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (data.success) {
        setImage(data.url)
        toast({
          title: "Success",
          description: "Image uploaded successfully",
        })
      }
    } catch (error) {
      console.error("Error uploading image:", error)
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      })
    } finally {
      setImageLoading(false)
    }
  }

  // Handle feature checkbox
  const handleFeatureChange = (key: keyof typeof features) => {
    setFeatures((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  // Handle variation changes
  const handleVariationChange = (index: number, key: keyof Variation, value: string | number) => {
    const newVariations = [...variations]
    newVariations[index] = {
      ...newVariations[index],
      [key]: key === "package" ? value : Number(value),
    }
    setVariations(newVariations)
  }

  // Add new variation
  const addVariation = () => {
    setVariations([
      ...variations,
      {
        package: "",
        perTablet: 0,
        quantity: 0,
        savings: 0,
        price: 0,
      },
    ])
  }

  // Remove variation
  const removeVariation = (index: number) => {
    setVariations(variations.filter((_, i) => i !== index))
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !description || !price || !image || !categoryId || !brandId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)

      const payload = {
        title,
        description,
        price: Number(price),
        image,
        category_id: categoryId,
        brand_id: brandId,
        status,
        features,
        variations,
      }

      const method = productId ? "PUT" : "POST"
      const url = productId ? `/api/admin/products/${productId}` : "/api/admin/products"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: productId ? "Product updated successfully" : "Product created successfully",
        })
        router.push("/dashboard/products")
      } else {
        throw new Error("Failed to save product")
      }
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title & Description */}
          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Product title"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Product description"
                  rows={4}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Image Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Product Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {image && (
                <div className="relative w-full h-64">
                  <img
                    src={image || "/placeholder.svg"}
                    alt="Product"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="image">Upload Image *</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={imageLoading}
                  required={!image}
                />
                {imageLoading && <p className="text-sm text-muted-foreground mt-2">Uploading...</p>}
              </div>
            </CardContent>
          </Card>

          {/* Variations */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Variations</CardTitle>
              <Button type="button" size="sm" onClick={addVariation} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Variation
              </Button>
            </CardHeader>
            <CardContent>
              {variations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No variations added yet</p>
              ) : (
                <div className="space-y-4">
                  {variations.map((variation, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Variation {index + 1}</p>
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeVariation(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Package</Label>
                          <Input
                            value={variation.package}
                            onChange={(e) => handleVariationChange(index, "package", e.target.value)}
                            placeholder="e.g., 180 tablets"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Per Tablet ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={variation.perTablet}
                            onChange={(e) => handleVariationChange(index, "perTablet", e.target.value)}
                            placeholder="e.g., 1.51"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Quantity</Label>
                          <Input
                            type="number"
                            value={variation.quantity}
                            onChange={(e) => handleVariationChange(index, "quantity", e.target.value)}
                            placeholder="e.g., 180"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Savings ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={variation.savings}
                            onChange={(e) => handleVariationChange(index, "savings", e.target.value)}
                            placeholder="e.g., 88"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs">Price ($)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={variation.price}
                          onChange={(e) => handleVariationChange(index, "price", e.target.value)}
                          placeholder="e.g., 272"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Category & Brand */}
          <Card>
            <CardHeader>
              <CardTitle>Category & Brand</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {categories.map((cat) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="brand">Brand *</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger id="brand">
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {brands.map((brand) => (
                      <SelectItem key={brand._id} value={brand._id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Price & Status */}
          <Card>
            <CardHeader>
              <CardTitle>Price & Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <Label htmlFor="status">Status *</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="newArrival"
                  checked={features.isNewArrival}
                  onChange={() => handleFeatureChange("isNewArrival")}
                  className="w-4 h-4"
                />
                <Label htmlFor="newArrival" className="cursor-pointer">
                  New Arrival
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="topProduct"
                  checked={features.isTopProduct}
                  onChange={() => handleFeatureChange("isTopProduct")}
                  className="w-4 h-4"
                />
                <Label htmlFor="topProduct" className="cursor-pointer">
                  Top Product
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="bestseller"
                  checked={features.isBestseller}
                  onChange={() => handleFeatureChange("isBestseller")}
                  className="w-4 h-4"
                />
                <Label htmlFor="bestseller" className="cursor-pointer">
                  Bestseller
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button type="submit" disabled={loading} className="w-full bg-[#45D1B6] text-white" size="lg">
            {loading ? "Saving..." : productId ? "Update Product" : "Create Product"}
          </Button>
        </div>
      </div>
    </form>
  )
}
