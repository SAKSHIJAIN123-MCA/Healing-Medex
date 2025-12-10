"use client"

import { ProductForm } from "../../components/product-form"
import { useParams } from "next/navigation"

export default function EditProductPage() {
  const params = useParams()
  const productId = params.id as string

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Product</h1>
        <p className="text-muted-foreground mt-1">Update product details</p>
      </div>
      <ProductForm productId={productId} />
    </div>
  )
}
