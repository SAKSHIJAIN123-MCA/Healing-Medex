import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import Banner from "@/app/lib/models/banners"

// GET all banners
export async function GET() {
  try {
    await connectDB()
    const banners = await Banner.find({}).sort({ createdAt: -1 }).lean()

    // Ensure all banners have the link field
    const bannersWithLinks = banners.map((banner) => ({
      ...banner,
      _id: banner._id.toString(),
      link: banner.link || null,
    }))

    console.log("API: Fetched banners with links:", bannersWithLinks)
    return NextResponse.json({ banners: bannersWithLinks }, { status: 200 })
  } catch (error) {
    console.error("GET banners error:", error)
    return NextResponse.json({ error: "Failed to fetch banners" }, { status: 500 })
  }
}

// Validate link function
const validateLink = (link: string): boolean => {
  if (!link || !link.trim()) return true // Empty link is valid (optional)

  // Check if it's an internal link (starts with /)
  if (link.startsWith("/")) {
    return true
  }

  // Check if it's a valid external URL
  try {
    new URL(link)
    return true
  } catch {
    return false
  }
}

// POST: Create a new banner
export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    console.log("API POST: Received body:", body)

    const { image, link } = body

    if (!image || typeof image !== "string") {
      return NextResponse.json({ error: "Image is required" }, { status: 400 })
    }

    // Create banner data object
    const bannerData: any = {
      image: image.trim(),
    }

    // Add link if provided and not empty
    if (link && typeof link === "string" && link.trim()) {
      bannerData.link = link.trim()
      console.log("API POST: Adding link:", link.trim())
    } else {
      console.log("API POST: No link provided or empty link")
    }

    console.log("API POST: Creating banner with data:", bannerData)

    const newBanner = new Banner(bannerData)
    const savedBanner = await newBanner.save()

    console.log("API POST: Saved banner:", savedBanner.toObject())

    return NextResponse.json(savedBanner.toObject(), { status: 201 })
  } catch (error: any) {
    console.error("POST banner error:", error)
    return NextResponse.json({ error: error?.message || "Failed to create banner" }, { status: 500 })
  }
}
