import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import Banner from "@/app/lib/models/banners"

// GET a banner by ID
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const banner = await Banner.findById(id).lean()
    if (!banner) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 })
    }

    const bannerWithLink = {
      ...banner,
      _id: banner._id.toString(),
      link: banner.link || "",
    }

    console.log("API GET single: Fetched banner:", bannerWithLink)
    return NextResponse.json(bannerWithLink)
  } catch (error) {
    console.error("GET banner error:", error)
    return NextResponse.json({ error: "Failed to fetch banner" }, { status: 500 })
  }
}

// UPDATE a banner by ID
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const body = await req.json()
    console.log("API PUT: Received body:", body)

    const { image, link } = body

    if (!image || typeof image !== "string") {
      return NextResponse.json({ error: "Image is required" }, { status: 400 })
    }

    // Create update data object
    const updateData: any = {
      image: image.trim(),
    }

    // Handle link field
    if (link && typeof link === "string" && link.trim()) {
      updateData.link = link.trim()
      console.log("API PUT: Updating with link:", link.trim())
    } else {
      updateData.link = null // Explicitly set to null if no link
      console.log("API PUT: Setting link to null")
    }

    console.log("API PUT: Update data:", updateData)

    const updatedBanner = await Banner.findByIdAndUpdate(id, updateData, { new: true }).lean()

    if (!updatedBanner) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 })
    }

    const bannerWithLink = {
      ...updatedBanner,
      _id: updatedBanner._id.toString(),
      link: updatedBanner.link || null,
    }

    console.log("API PUT: Updated banner:", bannerWithLink)
    return NextResponse.json(bannerWithLink)
  } catch (error) {
    console.error("PUT banner error:", error)
    return NextResponse.json({ error: "Failed to update banner" }, { status: 500 })
  }
}

// DELETE a banner by ID
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deleted = await Banner.findByIdAndDelete(id)
    if (!deleted) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Banner deleted successfully" })
  } catch (error) {
    console.error("DELETE banner error:", error)
    return NextResponse.json({ error: "Failed to delete banner" }, { status: 500 })
  }
}
