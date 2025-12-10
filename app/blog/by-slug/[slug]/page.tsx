"use client"

import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { useState, useEffect } from "react"

interface Blog {
  _id: string
  img: string
  title: string
  description: string
  category: string
  link: string
  slug: string
  content?: string
  createdAt?: string
}

// Default fallback blogs with slugs
const defaultBlogs: Blog[] = [
  {
    _id: "1",
    img: "/7-day diet.webp",
    title: "7-Day Diet Plan for Weight Loss",
    description: "Kickstart your fitness journey...",
    category: "General Health",
    link: "/blogdetail",
    slug: "7-day-diet-plan-for-weight-loss",
    content: `
      <h2>Understanding Weight Loss: The Basics</h2>
      <p>Before you begin your diet journey, you need to understand the fundamentals...</p>
      
      <h3>1. Reduce Calorie Intake</h3>
      <p>Calories in vs calories out is a basic principle...</p>
      
      <h3>2. Include More Fibre</h3>
      <p>Fibre helps you stay full for longer and reduces overall calorie intake...</p>
      
      <h2>7-Day Diet Plan for Weight Loss</h2>
      <ul>
        <li>Day 1: Detox and hydrate</li>
        <li>Day 2: Fibre-rich meals</li>
        <li>Day 3: Balanced protein intake</li>
        <li>Day 4: Healthy fats focus</li>
        <li>Day 5: Lower carb choices</li>
        <li>Day 6: Controlled portions</li>
        <li>Day 7: Review and balance</li>
      </ul>
    `,
  },
  {
    _id: "2",
    img: "/dietary practices.webp",
    title: "Dietary Practices That May Speed Up Your...",
    description: "Discover effective and natural dietary practices...",
    category: "General Health",
    link: "/blogdetail2",
    slug: "dietary-practices-that-may-speed-up-your",
    content: `
      <h2>Understanding Dietary Practices: The Basics</h2>
      <p>Healthy eating is about more than just calories; it involves nutrient balance, portion control, and mindful choices...</p>
      
      <h3>1. Prioritize Whole Foods</h3>
      <p>Focus on fruits, vegetables, whole grains, nuts, and seeds rather than processed foods to maximize nutrient intake.</p>
      
      <h3>2. Balance Macronutrients</h3>
      <p>A good mix of carbohydrates, proteins, and healthy fats supports energy and body functions effectively.</p>
    `,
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
]

export default function BlogDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const router = useRouter()
  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        console.log("Fetching blog with slug:", slug)

        // Try backend API first
        const res = await fetch(`/api/admin/blogs/by-slug/${slug}`)
        console.log("API Response status:", res.status)

        if (res.ok) {
          const data = await res.json()
          console.log("Blog data from API:", data)

          if (data && data._id && data.title) {
            setBlog({
              _id: data._id,
              img: data.img || "/placeholder.svg",
              title: data.title,
              description: data.description || "",
              category: data.category || "General",
              link: data.link || "",
              slug: data.slug || slug,
              // ✅ Fix: Only use content if it exists and is different from description
              content: data.content && data.content !== data.description ? data.content : undefined,
              createdAt: data.createdAt,
            })
            console.log("Blog set successfully:", data.title)
          } else {
            throw new Error("Invalid blog data")
          }
        } else {
          // If backend fails, check default blogs
          console.log("API failed, checking default blogs")
          const foundDefaultBlog = defaultBlogs.find((b) => b.slug === slug)

          if (foundDefaultBlog) {
            console.log("Found in default blogs:", foundDefaultBlog.title)
            setBlog(foundDefaultBlog)
          } else {
            console.log("Blog not found, redirecting to blog page")
            router.push("/blog")
            return
          }
        }
      } catch (error) {
        console.error("Error fetching blog:", error)

        // On error, check default blogs
        const foundDefaultBlog = defaultBlogs.find((b) => b.slug === slug)
        if (foundDefaultBlog) {
          console.log("Error occurred, using default blog:", foundDefaultBlog.title)
          setBlog(foundDefaultBlog)
        } else {
          console.log("Error occurred and no default blog found, redirecting...")
          router.push("/blog")
        }
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchBlog()
    }
  }, [slug, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Blog not found</div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-6 md:px-12 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-gray-50">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        <p className="text-sm text-gray-500 break-words">Home &gt; Blogs &gt; {blog.title}</p>
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-black">{blog.title}</h1>
        <p className="text-sm text-gray-600">
          By Healing Medex 24|7 | {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : "Updated on May 15, 2023"}
        </p>

        <div className="w-full h-[200px] sm:h-[250px] relative rounded overflow-hidden">
          <Image src={blog.img || "/placeholder.svg"} alt={blog.title} fill style={{ objectFit: "cover" }} />
        </div>

        <article className="space-y-4 text-sm text-gray-700">
          {/* ✅ Show description */}
          <p>{blog.description}</p>

          {/* ✅ Only show content if it exists and is different from description */}
          {blog.content && blog.content !== blog.description && (
            <div dangerouslySetInnerHTML={{ __html: blog.content }} />
          )}

          {/* ✅ Show default content ONLY for default blogs (not backend blogs) */}
          {!blog.content && defaultBlogs.some((defaultBlog) => defaultBlog._id === blog._id) && (
            <>
              <h2 className="text-xl font-semibold mt-6">Understanding the Topic: The Basics</h2>
              <p>This comprehensive guide covers everything you need to know about {blog.title.toLowerCase()}...</p>

              <h3 className="text-lg font-semibold mt-4">Key Points to Remember</h3>
              <p>Here are the most important aspects to consider when implementing these practices...</p>

              <h2 className="text-xl font-semibold mt-6">Practical Tips</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Start with small, manageable changes</li>
                <li>Stay consistent with your approach</li>
                <li>Monitor your progress regularly</li>
                <li>Seek professional guidance when needed</li>
              </ul>

              <h2 className="text-xl font-semibold mt-6">Conclusion</h2>
              <p>
                Following the guidelines outlined in this article can help you achieve better results. Remember to stay
                patient and consistent with your efforts.
              </p>
            </>
          )}
        </article>

        {/* FAQ */}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4 text-black">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="border p-4 rounded">
              <summary className="font-semibold cursor-pointer text-black">How can I get started with this topic?</summary>
              <p className="mt-2 text-sm text-gray-700">
                Start by reading this guide thoroughly and implementing the suggestions gradually.
              </p>
            </details>
            <details className="border p-4 rounded">
              <summary className="font-semibold cursor-pointer text-black">Are there any side effects to consider?</summary>
              <p className="mt-2 text-sm text-gray-700">
                Always consult with a healthcare professional before making significant changes to your routine.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-10">
        <div className="p-6 rounded bg-white">
          <h3 className="font-semibold mb-2 text-black">Services</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>
              <a href="#" className="hover:underline">
                Book Lab Tests
              </a>
            </li>
            <li>
              <a href="#" className="hover:underline">
                Online Doctor Consult
              </a>
            </li>
            <li>
              <a href="#" className="hover:underline">
                Order Medicines
              </a>
            </li>
            <li>
              <a href="#" className="hover:underline">
                Health Tips
              </a>
            </li>
          </ul>
        </div>

        <div className="p-6 rounded bg-white">
          <h3 className="font-semibold mb-2 text-black">Recommended for you</h3>
          <div className="space-y-4">
            {defaultBlogs.slice(0, 2).map((relatedBlog) => (
              <div key={relatedBlog._id} className="flex gap-2 items-center">
                <Image
                  src={relatedBlog.img || "/placeholder.svg"}
                  alt={relatedBlog.title}
                  width={60}
                  height={60}
                  className="rounded"
                />
                <Link href={`/blog/by-slug/${relatedBlog.slug}`}>
                  <p className="text-sm hover:text-blue-600 cursor-pointer text-black">{relatedBlog.title}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <form className="p-6 rounded space-y-4 bg-white text-black">
          <h3 className="font-semibold text-black">Subscribe</h3>
          <input type="email" placeholder="Enter your email" className="w-full p-2 border rounded text-sm text-black" />
          <button className="w-full bg-[#885204] text-white py-2 rounded text-sm hover:bg-blue-600 transition cursor-pointer">
            Submit
          </button>
        </form>
      </div>
    </div>
  )
}
