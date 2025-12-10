import { Enquiry } from "@/app/lib/models/enquiry"
import { connectDB } from "@/app/lib/db"
import { NextResponse } from "next/server"
import { Types } from "mongoose"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()

    const { id } = await params
    const body = await request.json()

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 })
    }

    const enquiry = await Enquiry.findByIdAndUpdate(id, { status: body.status }, { new: true })

    if (!enquiry) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 })
    }

    return NextResponse.json(enquiry)
  } catch (error) {
    console.error("Error updating enquiry:", error)
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()

    const { id } = await params

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 })
    }

    const enquiry = await Enquiry.findByIdAndDelete(id)

    if (!enquiry) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Enquiry deleted successfully" })
  } catch (error) {
    console.error("Error deleting enquiry:", error)
    return NextResponse.json({ error: "Failed to delete enquiry" }, { status: 500 })
  }
}
