"use client"

import { ProductForm } from "../components/product-form"

export default function AddProductPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Add Product</h1>
        <p className="text-muted-foreground mt-1">Create a new product in your catalog</p>
      </div>
      <ProductForm />
    </div>
  )
}
