"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

// Define the interface for a blog article
interface Article {
  _id: string
  img: string
  title: string
  description: string
  category: string
  link?: string // Optional, as we're generating slugs for internal links
  slug: string
  createdAt?: string // Optional, if you want to display creation date
}

const categories = [
  { icon: "/ayurveda.webp", label: "Ayurveda", link: "/category1" },
  { icon: "/conditions.webp", label: "Conditions", link: "/category2" },
  { icon: "/events.svg", label: "Events/Launches", link: "/category3" },
  {
    icon: "/General Health Icon.svg",
    label: "General Health",
    link: "/category4",
  },
  {
    icon: "/General Health Icon.svg",
    label: "Health & Nutrition",
    link: "/category5",
  },
  {
    icon: "/Health Devices_0.webp",
    label: "Health Devices",
    link: "/category6",
  },
]

// Default articles as fallback with slugs
const defaultArticles: Article[] = [
  {
    _id: "1",
    img: "/7-day diet.webp",
    title: "7-Day Diet Plan for Weight Loss",
    description: "Kickstart your fitness journey...",
    category: "General Health",
    link: "/blogdetail",
    slug: "7-day-diet-plan-for-weight-loss",
  },
  {
    _id: "2",
    img: "/dietary practices.webp",
    title: "Dietary Practices That May Speed Up Your...",
    description: "Discover effective and natural dietary practices...",
    category: "General Health",
    link: "/blogdetail2",
    slug: "dietary-practices-that-may-speed-up-your",
  },
  {
    _id: "3",
    img: "/apple cider.webp",
    title: "Does Apple Cider Vinegar Work for Weight...",
    description: "Curious about apple cider vinegar for weight loss? ...",
    category: "General Health",
    link: "/blogdetail3",
    slug: "does-apple-cider-vinegar-work-for-weight",
  },
  {
    _id: "4",
    img: "/weight loss.webp",
    title: "7 Easy Weight Loss Recipes",
    description: "Looking for healthy Indian recipes for weight loss? ...",
    category: "General Health",
    link: "/blogdetail4",
    slug: "7-easy-weight-loss-recipes",
  },
  {
    _id: "5",
    img: "/vitamins.webp",
    title: "Vitamins For Weight Loss: Know What Works",
    description: "Can vitamins help you lose weight? Discover top nutrients...",
    category: "General Health",
    link: "/blogdetail5",
    slug: "vitamins-for-weight-loss-know-what-works",
  },
  {
    _id: "6",
    img: "/fat loss.webp",
    title: "How Do Fat Loss Supplements Work?",
    description: "Curious about fat burner supplements? Discover how they work...",
    category: "General Health",
    link: "/blogdetail6",
    slug: "how-do-fat-loss-supplements-work",
  },
]

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [visibleCount, setVisibleCount] = useState(10)
  const [loading, setLoading] = useState(true)

  const handleViewMore = () => {
    setVisibleCount((prev) => prev + 10)
  }

  const hasMore = visibleCount < articles.length

  // Function to generate a slug from a title
  const generateSlug = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  // Fetch articles from API
  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true)
      try {
        const res = await fetch("/api/admin/blogs", { cache: "no-store" }) // Ensure fresh data
        const data = await res.json()

        let fetchedBlogs: Article[] = []

        // Check if the response directly contains an array of blogs
        if (Array.isArray(data)) {
          fetchedBlogs = data
        } else if (data.blogs && Array.isArray(data.blogs)) {
          // Handle paginated or wrapped response
          fetchedBlogs = data.blogs
        }

        if (fetchedBlogs.length > 0) {
          // Add slugs to backend articles if they don't have them
          const articlesWithSlugs = fetchedBlogs.map((article: any) => ({
            ...article,
            slug: article.slug || generateSlug(article.title),
          }))
          setArticles(articlesWithSlugs)
        } else {
          // Fallback to default articles if API returns empty or fails
          setArticles(defaultArticles)
        }
      } catch (error) {
        console.error("Failed to fetch articles:", error)
        // Fallback to default articles on error
        setArticles(defaultArticles)
      } finally {
        setLoading(false)
      }
    }

    fetchArticles()
  }, [])

  return (
    <div className="px-4 md:px-10 py-8 bg-gray-50">
     

   

      {/* Articles Section with updated links */}
      <div>
        <h2 className="text-xl font-bold mb-4 text-black">Latest Blog Articles</h2>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded shadow p-3 animate-pulse">
                <div className="w-full h-40 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 w-1/3 mb-1 rounded"></div>
                <div className="h-4 bg-gray-200 w-3/4 mb-2 rounded"></div>
                <div className="h-3 bg-gray-200 w-full rounded"></div>
              </div>
            ))}
          </div>
        ) : articles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.slice(0, visibleCount).map((article) => (
              <Link href={`/blog/by-slug/${article.slug}`} key={article._id}>
                <div className="bg-white rounded shadow p-3 cursor-pointer hover:shadow-md transition">
                  <Image
                    src={article.img || "/placeholder.svg"}
                    alt={article.title}
                    width={400}
                    height={200}
                    className="rounded w-full h-40 object-cover"
                  />
                  <p className="text-xs text-gray-600 mt-2">{article.category}</p>
                  <h3 className="font-semibold mt-1 text-sm text-black">{article.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{article.description}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">No articles found.</p>
        )}

        {/* View More Button */}
        {hasMore && !loading && (
          <div className="flex justify-center mt-10">
            <button
              onClick={handleViewMore}
              className="px-4 py-2 border rounded text-sm text-gray-700 hover:bg-gray-100 transition"
            >
              View More
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
