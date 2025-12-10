"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Save, Trash, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/app/hooks/use-toast"

interface IBlog {
  _id?: string
  img: string
  title: string
  description: string
  category: string
  link: string
  createdAt?: Date
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function BlogEditPage({ params }: PageProps) {
  const router = useRouter()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [id, setId] = useState<string>("")
  const [isNew, setIsNew] = useState(false)
  const [blogData, setBlogData] = useState<IBlog>({
    img: "",
    title: "",
    description: "",
    category: "",
    link: "",
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const initializeParams = async () => {
      try {
        const resolvedParams = await params
        const blogId = resolvedParams.id
        setId(blogId)
        setIsNew(blogId === "new")

        if (blogId !== "new") {
          await fetchBlog(blogId)
        } else {
          setIsLoading(false)
        }
      } catch (error) {
        console.error("Error resolving params:", error)
        toast({
          title: "Error",
          description: "Failed to load page parameters",
          variant: "destructive",
        })
        setIsLoading(false)
      }
    }

    initializeParams()
  }, [params, toast])

  const fetchBlog = async (blogId: string) => {
    try {
      const response = await fetch(`/api/admin/blogs/${blogId}`)
      if (!response.ok) {
        throw new Error("Failed to fetch blog")
      }
      const data = await response.json()
      setBlogData(data)
      setImagePreview(data.img)
    } catch (err) {
      console.error("Fetch error:", err)
      toast({
        title: "Error",
        description: "Failed to fetch blog",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setBlogData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
      toast({
        title: "Image selected",
        description: "Don't forget to save to upload the image",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSaving) return // Prevent double submission

    setIsSaving(true)

    try {
      // Validation
      const requiredFields = ["title", "description", "category", "link"]
      for (const field of requiredFields) {
        if (!blogData[field as keyof IBlog]) {
          toast({
            title: "Validation Error",
            description: `${field} is required`,
            variant: "destructive",
          })
          return
        }
      }

      if (!blogData.img && !imageFile) {
        toast({
          title: "Validation Error",
          description: "Featured image is required",
          variant: "destructive",
        })
        return
      }

      let imageUrl = blogData.img

      // Upload image if new file selected
      if (imageFile) {
        const formData = new FormData()
        formData.append("file", imageFile)

        const uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: formData,
        })

        if (!uploadResponse.ok) {
          const uploadError = await uploadResponse.json()
          throw new Error(uploadError.error || "Failed to upload image")
        }

        const result = await uploadResponse.json()
        imageUrl = result.url
      }

      const finalData = { ...blogData, img: imageUrl }

      // Save blog data
      const apiUrl = isNew ? "/api/admin/blogs" : `/api/admin/blogs/${id}`
      const method = isNew ? "POST" : "PUT"

      console.log("Saving to:", apiUrl, "Method:", method, "Data:", finalData)

      const response = await fetch(apiUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error("Save error response:", errorData)
        throw new Error(errorData.error || `Failed to ${isNew ? "create" : "update"} blog`)
      }

      const savedBlog = await response.json()
      console.log("Blog saved successfully:", savedBlog)

      toast({
        title: "Success",
        description: isNew ? "Blog created successfully" : "Blog updated successfully",
      })

      router.push("/dashboard/blogs")
    } catch (error) {
      console.error("Save error:", error)
      toast({
        title: "Save Error",
        description: error instanceof Error ? error.message : "Failed to save blog",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <div className="w-16 h-16 border-4 border-amber-700 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 px-10 py-16">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="outline" size="icon" asChild className="hover:bg-[#45D1B6] hover:text-white bg-transparent">
            <Link href="/dashboard/blogs">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold">{isNew ? "Create New Blog" : "Edit Blog"}</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="text-lg bg-[#000000a3] text-white"
            onClick={() => router.push("/dashboard/blogs")}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="submit" form="blog-form" disabled={isSaving} className="text-lg bg-[#45D1B6] text-white">
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <form id="blog-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            value={blogData.title}
            onChange={handleInputChange}
            required
            disabled={isSaving}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            value={blogData.description}
            onChange={handleInputChange}
            rows={4}
            required
            disabled={isSaving}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            name="category"
            value={blogData.category}
            onChange={handleInputChange}
            required
            disabled={isSaving}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="link">External Link</Label>
          <Input
            id="link"
            name="link"
            value={blogData.link}
            onChange={handleInputChange}
            required
            disabled={isSaving}
          />
        </div>

        {/* Featured Image */}
        <div className="space-y-2">
          <Label>Featured Image</Label>
          <div className="border rounded-md p-4 bg-gray-50">
            {imagePreview ? (
              <div className="relative">
                <div className="relative aspect-video w-full max-h-[500px] rounded-md overflow-hidden">
                  <Image
                    src={imagePreview || "/placeholder.svg?height=400&width=800"}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 bg-black"
                  disabled={isSaving}
                  onClick={() => {
                    setImageFile(null)
                    setImagePreview("")
                    setBlogData((prev) => ({ ...prev, img: "" }))
                  }}
                >
                  <Trash className="h-4 w-4 text-white" />
                </Button>
              </div>
            ) : (
              <div
                className="flex flex-col items-center justify-center h-[200px] bg-gray-100 rounded-md cursor-pointer"
                onClick={handleImageClick}
              >
                <Upload className="h-12 w-12 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500 mb-4">Click to upload image</p>
                <Button type="button" size="sm" variant="outline" disabled={isSaving}>
                  Choose Image
                </Button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              disabled={isSaving}
            />
            <p className="text-xs text-gray-500 mt-2">Recommended size: 1200x630 pixels (16:9 ratio)</p>
          </div>
        </div>
      </form>
    </div>
  )
}
