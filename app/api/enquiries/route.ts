import { Enquiry } from "@/app/lib/models/enquiry"
import { connectDB } from "@/app/lib/db"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    console.log("[v0] Connecting to database...")
    await connectDB()
    console.log("[v0] Database connected")

    const body = await request.json()
    console.log("[v0] Request body:", body)

    const enquiry = new Enquiry({
      productId: body.productId,
      productName: body.productName,
      name: body.name,
      email: body.email,
      phone: body.phone,
      message: body.message,
      status: "new",
    })

    console.log("[v0] Saving enquiry:", enquiry)
    const savedEnquiry = await enquiry.save()
    console.log("[v0] Enquiry saved successfully:", savedEnquiry)

    return NextResponse.json(savedEnquiry, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating enquiry:", error)
    return NextResponse.json(
      { error: "Failed to create enquiry", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
