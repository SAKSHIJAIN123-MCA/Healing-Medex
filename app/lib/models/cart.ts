import mongoose from "mongoose"

export interface ICartItem {
  _id?: string
  userId: string
  productId: string
  quantity: number
  selectedVariation?: {
    package: string
    perTablet: number
    quantity: number
    savings: number
    price: number
  }
  product?: {
    _id: string
    title: string
    slug: string
    price: number
    image: string
    description?: string
  }
  createdAt?: string
  updatedAt?: string
}

const CartItemSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, default: "guest" },
    productId: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    selectedVariation: {
      package: { type: String },
      perTablet: { type: Number },
      quantity: { type: Number },
      savings: { type: Number },
      price: { type: Number },
    },
    product: {
      _id: { type: String, required: true },
      title: { type: String, required: true },
      slug: { type: String, required: true },
      price: { type: Number, required: true },
      image: { type: String, required: true },
      description: { type: String },
    },
  },
  {
    timestamps: true,
  },
)

export const CartItem = mongoose.models.CartItem || mongoose.model("CartItem", CartItemSchema)
