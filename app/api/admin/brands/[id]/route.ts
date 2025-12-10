import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/app/lib/db"
import Brand from "@/app/lib/models/brand"

// GET a brand by ID
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const brand = await Brand.findById(id)
    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }
    return NextResponse.json(brand)
  } catch (error) {
    console.error("GET brand error:", error)
    return NextResponse.json({ error: "Failed to fetch brand" }, { status: 500 })
  }
}

// UPDATE a brand by ID
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const body = await req.json()
    const { name, image, bgColor } = body

    if (!name || !image || !bgColor) {
      return NextResponse.json({ error: "Name, image, and bgColor are required" }, { status: 400 })
    }

    const updatedBrand = await Brand.findByIdAndUpdate(id, { name, image, bgColor }, { new: true })

    if (!updatedBrand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    return NextResponse.json(updatedBrand)
  } catch (error) {
    console.error("PUT brand error:", error)
    return NextResponse.json({ error: "Failed to update brand" }, { status: 500 })
  }
}

// DELETE a brand by ID
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deleted = await Brand.findByIdAndDelete(id)
    if (!deleted) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Brand deleted successfully" })
  } catch (error) {
    console.error("DELETE brand error:", error)
    return NextResponse.json({ error: "Failed to delete brand" }, { status: 500 })
  }
}
