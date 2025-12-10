import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { connectDB } from "@/app/lib/db"
import { CartItem } from "@/app/lib/models/cart"

function getSessionId(request: NextRequest): string {
  const cookieStore = cookies()
  const sessionId = cookieStore.get("cart_session_id")?.value

  if (!sessionId) {
    return ""
  }

  return sessionId
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB()

    const sessionId = getSessionId(request)

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "No session found" }, { status: 400 })
    }

    const result = await CartItem.deleteMany({ userId: sessionId })

    const response = NextResponse.json({
      success: true,
      message: `Cleared ${result.deletedCount} items from cart`,
    })

    response.cookies.set("cart_session_id", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Cart clear error:", error)
    return NextResponse.json({ success: false, error: "Failed to clear cart" }, { status: 500 })
  }
}
