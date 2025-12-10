import { NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import { Product } from "@/app/lib/models/product"

// GET product by slug
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  try {
    await connectDB()

    const product = await Product.findOne({
      slug: params.slug,
      status: "live",
    })
      .populate("category_id")
      .populate("brand_id")

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

// POST add review to product
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  try {
    await connectDB()

    const { name, email, rating, comment } = await req.json()

    if (!name || !email || !rating || !comment) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const product = await Product.findOneAndUpdate(
      { slug: params.slug, status: "live" },
      {
        $push: {
          reviews: {
            name,
            email,
            rating: Number(rating),
            comment,
            createdAt: new Date(),
          },
        },
      },
      { new: true },
    )
      .populate("category_id")
      .populate("brand_id")

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error("Error adding review:", error)
    return NextResponse.json({ error: "Failed to add review" }, { status: 500 })
  }
}
