import { NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import { Product } from "@/app/lib/models/product"

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

// GET all products or filter by status and search
export async function GET(req: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status")
    const search = searchParams.get("search")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    const query: any = {}
    if (status) query.status = status
    if (search) {
      query.title = { $regex: search, $options: "i" }
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("category_id", "name")
        .populate("brand_id", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(query),
    ])

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      products,
      meta: {
        total,
        totalPages,
        currentPage: page,
        perPage: limit,
      },
    })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

// POST create new product
export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const { title, description, price, image, category_id, brand_id, status, features, variations } = body

    if (!title || !description || !price || !image || !category_id || !brand_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const slug = generateSlug(title)

    const product = await Product.create({
      title,
      slug,
      description,
      price,
      image,
      category_id,
      brand_id,
      status: status || "draft",
      features: features || { isNewArrival: false, isTopProduct: false, isBestseller: false },
      variations: variations || [],
      reviews: [],
    })

    await product.populate("category_id", "name")
    await product.populate("brand_id", "name")

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
