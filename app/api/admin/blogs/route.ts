import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import Blog from "@/app/lib/models/blog"
import slugify from "slugify"

// ✅ GET all blogs with pagination support
export async function GET(req: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    const [blogs, totalBlogs] = await Promise.all([
      Blog.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Blog.countDocuments(),
    ])

    const totalPages = Math.ceil(totalBlogs / limit)

    return NextResponse.json({
      blogs,
      meta: {
        totalBlogs,
        totalPages,
        currentPage: page,
        perPage: limit,
      },
    })
  } catch (error) {
    console.error("GET blogs error:", error)
    return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 })
  }
}

// ✅ POST a new blog with unique slug
export async function POST(req: NextRequest) {
  try {
    await connectDB()

    let body
    try {
      body = await req.json()
      console.log("Received JSON:", body)
    } catch (err) {
      console.error("Invalid JSON in request body:", err)
      return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 })
    }

    const requiredFields = ["title", "description", "category", "link", "img"]
    for (const field of requiredFields) {
      if (!body[field] || typeof body[field] !== "string" || body[field].trim() === "") {
        console.warn(`Validation failed: ${field} is missing or invalid`)
        return NextResponse.json({ error: `${field} is required` }, { status: 400 })
      }
    }

    // ✅ Generate a unique slug from title
    const baseSlug = slugify(body.title, { lower: true, strict: true })
    let uniqueSlug = baseSlug
    let counter = 1

    while (await Blog.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${baseSlug}-${counter++}`
    }

    body.slug = uniqueSlug

    const blog = new Blog(body)
    const savedBlog = await blog.save()

    return NextResponse.json(savedBlog, { status: 201 })
  } catch (error) {
    console.error("POST blog error:", error)
    return NextResponse.json({ error: "Failed to create blog" }, { status: 500 })
  }
}
