import { NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import { Product } from "@/app/lib/models/product"

// GET all reviews from all products
export async function GET(req: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    // Get all products and extract reviews
    const products = await Product.find({}).select("_id title slug reviews")

    // Flatten reviews with product info
    let allReviews = []
    for (const product of products) {
      if (product.reviews && product.reviews.length > 0) {
        allReviews = allReviews.concat(
          product.reviews.map((review: any) => ({
            ...(review.toObject ? review.toObject() : review),
            productId: product._id,
            productTitle: product.title,
            productSlug: product.slug,
          })),
        )
      }
    }

    // Sort by date descending
    allReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const total = allReviews.length
    const totalPages = Math.ceil(total / limit)
    const paginatedReviews = allReviews.slice(skip, skip + limit)

    return NextResponse.json({
      reviews: paginatedReviews,
      meta: {
        total,
        totalPages,
        currentPage: page,
        perPage: limit,
      },
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}
