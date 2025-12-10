import { type NextRequest, NextResponse } from "next/server"
import Blog from "@/app/lib/models/blog" // Corrected import path
import { connectDB } from "@/app/lib/db" // Corrected import path

// Define the interface for a Blog document
interface IBlog {
  _id: string
  img?: string
  title: string
  description?: string
  category?: string
  link?: string
  slug: string
  createdAt?: Date
  __v?: number // Mongoose version key
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    console.log("🔍 Incoming request for blog slug:", slug)

    await connectDB()
    console.log("✅ Connected to database")

    if (!slug) {
      console.warn("⚠️ Slug not provided")
      return NextResponse.json({ error: "Slug is required" }, { status: 400 })
    }

    // Explicitly cast the result to IBlog | null
    const blog = (await Blog.findOne({ slug }).lean()) as IBlog | null

    if (!blog) {
      console.warn("❌ Blog not found for slug:", slug)
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    console.log("✅ Blog found:", blog.title)

    const response = {
      _id: blog._id.toString(),
      img: blog.img || "/placeholder.svg",
      title: blog.title || "Untitled",
      description: blog.description || "",
      category: blog.category || "Uncategorized",
      link: blog.link || "",
      slug: blog.slug,
      createdAt: blog.createdAt?.toISOString ? blog.createdAt.toISOString() : new Date().toISOString(),
    }

    return NextResponse.json(response)
  } catch (error: any) {
    console.error("❌ Error in GET /blog/by-slug/[slug]:", error)
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: process.env.NODE_ENV === "development" ? error.message : "Something went wrong",
      },
      { status: 500 },
    )
  }
}
