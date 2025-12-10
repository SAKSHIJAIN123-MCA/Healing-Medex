import { type NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Brand from "@/app/lib/models/brand";

// GET all brands
export async function GET() {
  try {
    await connectDB();
    const brands = await Brand.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ brands }, { status: 200 });
  } catch (error) {
    console.error("GET brands error:", error);
    return NextResponse.json({ error: "Failed to fetch brands" }, { status: 500 });
  }
}

// POST: Create a new brand
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, image, bgColor } = body;

    if (!name || !image || !bgColor) {
      return NextResponse.json(
        { error: "Name, image, and bgColor are required" },
        { status: 400 }
      );
    }

    const newBrand = new Brand({ name, image, bgColor });
    const savedBrand = await newBrand.save();

    return NextResponse.json(savedBrand, { status: 201 });
  } catch (error: any) {
    console.error("POST brand error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create brand" },
      { status: 500 }
    );
  }
}
