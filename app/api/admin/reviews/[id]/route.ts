import { NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import { Product } from "@/app/lib/models/product"

// PUT update a review
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const { productId, reviewId, rating, comment, name, email } = await req.json()

    // Find the product and update the specific review
    const product = await Product.findById(productId)

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const reviewIndex = product.reviews.findIndex((r: any) => r._id.toString() === reviewId)

    if (reviewIndex === -1) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    // Update review fields
    product.reviews[reviewIndex].name = name || product.reviews[reviewIndex].name
    product.reviews[reviewIndex].email = email || product.reviews[reviewIndex].email
    product.reviews[reviewIndex].rating = rating || product.reviews[reviewIndex].rating
    product.reviews[reviewIndex].comment = comment || product.reviews[reviewIndex].comment

    await product.save()

    return NextResponse.json({ message: "Review updated successfully", review: product.reviews[reviewIndex] })
  } catch (error) {
    console.error("Error updating review:", error)
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 })
  }
}

// DELETE a review
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const { productId, reviewId } = await req.json()

    // Find the product and remove the specific review
    const product = await Product.findByIdAndUpdate(
      productId,
      {
        $pull: { reviews: { _id: reviewId } },
      },
      { new: true },
    )

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Review deleted successfully" })
  } catch (error) {
    console.error("Error deleting review:", error)
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 })
  }
}
