import { Enquiry } from "@/app/lib/models/enquiry"
import { connectDB } from "@/app/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    await connectDB()

    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean()

    return NextResponse.json(enquiries)
  } catch (error) {
    console.error("Error fetching enquiries:", error)
    return NextResponse.json({ error: "Failed to fetch enquiries" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectDB()

    const body = await request.json()

    const enquiry = new Enquiry({
      productId: body.productId,
      productName: body.productName,
      name: body.name,
      email: body.email,
      phone: body.phone,
      message: body.message,
    })

    await enquiry.save()

    return NextResponse.json(enquiry, { status: 201 })
  } catch (error) {
    console.error("Error creating enquiry:", error)
    return NextResponse.json({ error: "Failed to create enquiry" }, { status: 500 })
  }
}
