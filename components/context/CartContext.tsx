"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { toast } from "sonner"

interface Product {
  _id: string
  title: string
  slug: string
  price: number
  image: string
  description?: string
}

interface Variation {
  _id?: string
  package: string
  perTablet: number
  quantity: number
  savings: number
  price: number
}

interface CartItem {
  _id: string
  userId: string
  productId: string
  quantity: number
  selectedVariation?: Variation
  product: Product
}

interface CartContextType {
  cartItems: CartItem[]
  addToCart: (product: Product, quantity?: number, variation?: Variation) => Promise<void>
  removeFromCart: (itemId: string) => Promise<void>
  updateQuantity: (itemId: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  cartCount: number
  cartTotal: number
  isLoading: boolean
}

const defaultContextValue: CartContextType = {
  cartItems: [],
  addToCart: async () => {},
  removeFromCart: async () => {},
  updateQuantity: async () => {},
  clearCart: async () => {},
  isOpen: false,
  openCart: () => {},
  closeCart: () => {},
  cartCount: 0,
  cartTotal: 0,
  isLoading: true,
}

const CartContext = createContext<CartContextType>(defaultContextValue)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    return () => setIsMounted(false)
  }, [])

  useEffect(() => {
    if (isMounted) {
      const fetchCart = async () => {
        try {
          console.log("[v0] CartContext: Fetching cart data...")
          const res = await fetch("/api/cart", {
            credentials: "include",
          })
          const data = await res.json()

          console.log("[v0] CartContext: Cart data received:", data)

          if (data.success && data.cart) {
            setCartItems(data.cart)
            console.log("[v0] CartContext: Cart items set:", data.cart.length, "items")
          }
        } catch (error) {
          console.error("[v0] CartContext: Failed to fetch cart:", error)
        } finally {
          setIsLoading(false)
        }
      }

      fetchCart()
    }
  }, [isMounted])

  const openCart = () => setIsOpen(true)
  const closeCart = () => setIsOpen(false)

  const addToCart = async (product: Product, quantity = 1, variation?: Variation) => {
    try {
      console.log("[v0] CartContext: Adding to cart -", product.title, "Quantity:", quantity)

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId: product._id,
          quantity,
          product,
          selectedVariation: variation,
        }),
      })

      if (response.ok) {
        console.log("[v0] CartContext: Item added, refreshing cart...")

        const cartResponse = await fetch("/api/cart", {
          credentials: "include",
        })

        if (cartResponse.ok) {
          const data = await cartResponse.json()
          console.log("[v0] CartContext: Cart refreshed:", data.cart.length, "items")

          if (data.success && data.cart) {
            setCartItems(data.cart)
          }
        }
        toast.success("Added to cart")
        openCart()
      } else {
        toast.error("Failed to add to cart")
      }
    } catch (error) {
      console.error("[v0] CartContext: Failed to add to cart:", error)
      toast.error("Something went wrong")
    }
  }

  const removeFromCart = async (itemId: string) => {
    try {
      const response = await fetch(`/api/cart`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ itemId }),
      })

      if (response.ok) {
        const cartResponse = await fetch("/api/cart", {
          credentials: "include",
        })

        if (cartResponse.ok) {
          const data = await cartResponse.json()
          if (data.success && data.cart) {
            setCartItems(data.cart)
          }
        }
        toast.success("Item removed from cart")
      } else {
        toast.error("Failed to remove item")
      }
    } catch (error) {
      console.error("[v0] CartContext: Failed to remove item:", error)
      toast.error("Failed to remove item")
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return

    try {
      const response = await fetch(`/api/cart`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ itemId, quantity }),
      })

      if (response.ok) {
        const cartResponse = await fetch("/api/cart", {
          credentials: "include",
        })

        if (cartResponse.ok) {
          const data = await cartResponse.json()
          if (data.success && data.cart) {
            setCartItems(data.cart)
          }
        }
      } else {
        toast.error("Failed to update quantity")
      }
    } catch (error) {
      console.error("[v0] CartContext: Failed to update quantity:", error)
      toast.error("Failed to update quantity")
    }
  }

  const clearCart = async () => {
    try {
      const response = await fetch("/api/cart/clear", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      })

      if (response.ok) {
        setCartItems([])
        toast.success("Cart cleared")
      } else {
        toast.error("Failed to clear cart")
      }
    } catch (error) {
      console.error("[v0] CartContext: Failed to clear cart:", error)
      toast.error("Failed to clear cart")
    }
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cartItems.reduce((sum, item) => {
    const itemPrice = item.selectedVariation?.price ?? item.product?.price ?? 0
    return sum + itemPrice * (item.quantity ?? 0)
  }, 0)

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isOpen,
        openCart,
        closeCart,
        cartCount,
        cartTotal,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  return context
}
