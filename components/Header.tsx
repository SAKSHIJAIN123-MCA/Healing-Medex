"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, type MouseEvent } from "react"
import { useRouter } from "next/navigation"
import { FaTruck, FaBars, FaTimes } from "react-icons/fa"
import CartDrawer from "@/components/CartDrawer"
import { useCart } from "@/components/context/CartContext"
import { useWishlist } from "@/components/context/WishlistContext"

interface ICategory {
  _id: string
  name: string
  slug?: string
  title?: string
  description?: string
  images?: string
  isActive?: boolean
}

interface IProduct {
  _id: string
  title: string
  slug: string
  price: number
  image: string
}

const Header = () => {
  const { cartCount, isOpen: isCartOpen, openCart, closeCart } = useCart()
  const { wishlistCount } = useWishlist()
  const router = useRouter()

  const [categories, setCategories] = useState<ICategory[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<string>("")

  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<IProduct[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ✅ Fetch Categories
  useEffect(() => {
    const fetchHeaderCategory = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/categories`)

        if (!res.ok) {
          throw new Error(`Failed to fetch header category: ${res.status}`)
        }

        const data = await res.json()
        const categoryList = Array.isArray(data) ? data : data.categories || []
        setCategories(categoryList)
      } catch (error) {
        console.error("Failed to fetch header category:", error)
        setError("Failed to load category")
        setCategories([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchHeaderCategory()
  }, [])

  // ✅ Debounced Search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm.trim()) {
        doSearch(searchTerm.trim())
        setShowSearchResults(true)
      } else {
        setSearchResults([])
        setShowSearchResults(false)
      }
    }, 500)
    return () => clearTimeout(handler)
  }, [searchTerm])

  // ✅ Close search when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest(".search-container")) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener("click", handleClick as any)
    return () => document.removeEventListener("click", handleClick as any)
  }, [])

  // ✅ Search API - Updated for new product model fields
  const doSearch = async (term: string) => {
    setIsSearching(true)
    try {
      const qp = new URLSearchParams({ search: term }).toString()
      const res = await fetch(`/api/products?${qp}`)
      if (!res.ok) throw new Error("Search failed")
      const data = await res.json()

      const filteredProducts = (data.products || []).filter((product: IProduct) =>
        product.title.toLowerCase().includes(term.toLowerCase()),
      )

      setSearchResults(filteredProducts)
    } catch (err) {
      console.error("Search error", err)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchResultClick = (productSlug: string) => {
    setShowSearchResults(false)
    setSearchTerm("")
    setSearchResults([])
    router.push(`/products/${productSlug}`)
  }

  return (
    <>
      <header className="w-full bg-white">
        {/* Topbar */}
        <div className="bg-[#45D1B6] text-white text-sm py-2 flex justify-center items-center gap-2 px-2 text-center">
          <FaTruck className="text-white" />
          <span>Unlocking Global Medicines with Free World Wide Shipping</span>
        </div>

        {/* Main Header */}
        <div className="shadow-md pt-2 pb-2">
          <div className="max-w-7xl mx-auto grid grid-cols-3 items-center pt-4 py-2 md:py-2 px-1 md:px-2">
            {/* Left - Menu + Links */}
            <div className="flex items-center">
              <div className="md:hidden">
                <button className="text-xl md:text-2xl text-[#45D1B6] p-1" onClick={() => setMenuOpen(!menuOpen)}>
                  {menuOpen ? <FaTimes /> : <FaBars />}
                </button>
              </div>

              <div className="hidden md:flex gap-2 lg:gap-2 items-center">
                <Link
                  href="/"
                  className="rounded-md px-2 lg:px-4 py-1 lg:py-2 text-sm lg:text-base font-medium transition-colors text-black hover:text-[#45D1B6]"
                >
                  Home
                </Link>

                <Link
                  href="/blog"
                  className="rounded-md px-2 lg:px-4 py-1 lg:py-2 text-sm lg:text-base font-medium transition-colors text-black hover:text-[#45D1B6]"
                >
                  Blog
                </Link>
                <Link
                  href="/about"
                  className="rounded-md px-2 lg:px-4 py-1 lg:py-2 text-sm lg:text-base font-medium transition-colors text-black hover:text-[#45D1B6]"
                >
                  About Us
                </Link>

                <Link
                  href="/contact"
                  className="rounded-md px-2 lg:px-4 py-1 lg:py-2 text-sm lg:text-base font-medium transition-colors text-black hover:text-[#45D1B6]"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Center - Logo */}
            <div className="flex justify-center">
              <Link href="/">
                <div className="relative w-[150px] h-[58px]">
                  <Image src="/healinglogo.jpg" alt="Logo" fill className="object-contain" />
                </div>
              </Link>
            </div>

            {/* Right - Search + Icons */}
            <div className="flex items-center gap-4 justify-end">
              {/* Search */}
              <div className="relative search-container">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-200 rounded-lg py-2 px-6 w-40 md:w-68 focus:outline-none focus:ring-2 focus:ring-[#45D1B6] focus:border-[#45D1B6] transition-all duration-200 hover:shadow-md focus:bg-white text-gray-700 placeholder-gray-400"
                  />
                  <svg
                    className="absolute right-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>

                {/* Loading */}
                {isSearching && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#45D1B6] text-sm animate-pulse">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  </div>
                )}

                {/* Search Results */}
                {showSearchResults && searchResults.length > 0 && (
                  <div className="absolute mt-2 bg-white border border-gray-200 rounded-lg shadow-xl w-full md:w-80 z-50 max-h-96 overflow-y-auto">
                    {searchResults.map((prod) => (
                      <div
                        key={prod._id}
                        onClick={() => handleSearchResultClick(prod.slug)}
                        className="flex items-center gap-3 px-3 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                      >
                        <div className="relative w-12 h-12 flex-shrink-0">
                          <Image
                            src={
                              prod.image ||
                              `/placeholder.svg?height=48&width=48&query=${encodeURIComponent(prod.title)}`
                            }
                            alt={prod.title}
                            width={48}
                            height={48}
                            className="rounded object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = `/placeholder.svg?height=48&width=48&query=${encodeURIComponent(prod.title)}`
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">{prod.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-semibold text-red-600">${prod.price.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Login */}
              <Link href="/login">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  focusable="false"
                  className="w-6 h-6 md:w-6 md:h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M8 6a4 4 0 118 0 4 4 0 01-8 0zm4-5.33a5.33 5.33 0 100 10.66 5.33 5.33 0 000-10.66zm7.44 16.2c1.49 1.09 2.44 2.99 2.55 6.46H2.01c.11-3.47 1.05-5.37 2.53-6.46C6.21 15.67 8.67 15.33 12 15.33s5.8.34 7.44 1.54zM12 14c-3.33 0-6.2.32-8.23 1.8C1.69 17.31.67 19.91.67 24v.67h22.66V24c0-4.09-1.03-6.69-3.1-8.2C18.2 14.32 15.33 14 12 14z"
                    fill="currentColor"
                  />
                </svg>
              </Link>

              {/* Cart */}
              <div className="relative cursor-pointer" onClick={openCart}>
                <svg
                  className="w-6 h-6 md:w-12 md:h-12"
                  aria-hidden="true"
                  focusable="false"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="m9.45 7.08h-1.9l-.46 6.96a3 3 0 0 0 2.99 3.2h4.43a3 3 0 0 0 2.99-3.2l-.47-6.96zm0 .6h-1.33l-.43 6.4a2.4 2.4 0 0 0 2.39 2.56h4.43a2.4 2.4 0 0 0 2.4-2.56l-.43-6.4h-1.33v.38a2.85 2.85 0 1 1 -5.7 0zm5.1 0h-4.5v.38a2.25 2.25 0 1 0 4.5 0z"
                    fill="currentColor"
                    fillRule="evenodd"
                  />
                </svg>
                <span className="absolute top-[4px] right-0 bg-red-600 text-white text-xs rounded-full px-1">
                  {cartCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        {categories.length > 2 && (
          <div className="bg-gray-100 text-gray-800 border-t border-b border-gray-200">
            <div className="hidden md:flex justify-center gap-6 lg:gap-12 text-sm lg:text-[17px] capitalize py-2 lg:py-3 max-w-7xl mx-auto flex-wrap">
              {categories.slice(2).map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${cat.slug}`}
                  className="hover:text-[#45D1B6] transition-colors whitespace-nowrap"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
              <div className="md:hidden flex flex-col bg-white px-4 py-4 gap-4 shadow-md border-t max-h-[70vh] overflow-y-auto">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="font-medium text-left py-2 px-2 rounded-md transition-colors text-black hover:bg-gray-50"
                >
                  Home
                </Link>

                <Link
                  href="/blog"
                  onClick={() => setMenuOpen(false)}
                  className="font-medium text-left py-2 px-2 rounded-md transition-colors text-black hover:bg-gray-50"
                >
                  Blog
                </Link>

                <Link
                  href="/about"
                  onClick={() => setMenuOpen(false)}
                  className="font-medium text-left py-2 px-2 rounded-md transition-colors text-black hover:bg-gray-50"
                >
                  About Us
                </Link>

                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="font-medium text-left py-2 px-2 rounded-md transition-colors text-black hover:bg-gray-50"
                >
                  Contact Us
                </Link>

                <div className="border-t pt-4 mt-2 flex flex-col gap-2">
                  {categories.slice(2).map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/categories`}
                      onClick={() => setMenuOpen(false)}
                      className="font-medium text-left py-2 px-2 rounded-md transition-colors text-gray-600 hover:text-black"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </>
  )
}

export default Header
