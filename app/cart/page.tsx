"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useCart } from "@/components/context/CartContext"

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount, isLoading } = useCart()

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#45D1B6] mx-auto"></div>
        <p className="mt-4">Loading cart...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Shopping Cart</h1>
        <p className="text-gray-600 mt-1">{cartCount} items in your cart</p>
      </div>

      {!cartItems || cartItems.length === 0 ? (
        <Card className="text-center py-12 border border-gray-200">
          <CardContent>
            <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
            <p className="text-gray-600 mb-4">Add some items to get started</p>
            <Link href="/products">
              <Button className="border border-[#45D1B6] text-[#45D1B6] hover:bg-[#45D1B6] hover:text-white">
                Continue Shopping
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {/* Clear Cart Button */}
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Cart Items</h2>
              <Button variant="outline" onClick={clearCart} className="text-red-600 hover:text-red-700 bg-transparent">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Cart
              </Button>
            </div>

            {cartItems.map((item) => {
              const itemPrice = item.selectedVariation?.price ?? item.product?.price ?? 0
              return (
                <Card key={item._id} className="border border-gray-200 relative">
                  <CardContent className="p-4">
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="absolute top-2 right-2 text-gray-500 hover:text-red-600 p-1 rounded"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                    <div className="flex items-center space-x-4">
                      <div className="relative h-24 w-24 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        <Image
                          src={
                            item.product?.image && item.product.image.startsWith("http")
                              ? item.product.image
                              : item.product?.image || "/placeholder.svg?height=96&width=96&query=product"
                          }
                          alt={item.product?.title || "Product"}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <h3 className="text-base font-semibold text-gray-900">{item.product?.title}</h3>
                        {item.selectedVariation && (
                          <div className="mt-1">
                            <span className="text-sm text-gray-600">Pack: {item.selectedVariation.package}</span>
                          </div>
                        )}
                        <div className="mt-1">
                          <span className="text-sm font-medium text-[#45D1B6]">${itemPrice.toFixed(2)} / pill</span>
                        </div>
                        {item.product?.slug && (
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="text-[#45D1B6] hover:underline text-sm mt-1 inline-block"
                          >
                            View Product
                          </Link>
                        )}

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item._id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="px-3 py-1 border rounded min-w-10 text-center text-sm">
                              {item.quantity}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="text-right text-sm font-medium text-[#45D1B6]">
                            ${(itemPrice * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4 border border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({cartCount} items)</span>
                  <span className="text-gray-900">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-[#45D1B6]">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-2">
                <Link href="/checkout" className="w-full">
                  <Button className="w-full bg-[#45D1B6] hover:bg-[#3bb8a0] text-white font-semibold">
                    Proceed to Checkout
                  </Button>
                </Link>
                <Link href="/products" className="w-full">
                  <Button
                    variant="outline"
                    className="w-full border-[#45D1B6] text-[#45D1B6] hover:bg-[#45D1B6] hover:text-white bg-transparent"
                  >
                    Continue Shopping
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
