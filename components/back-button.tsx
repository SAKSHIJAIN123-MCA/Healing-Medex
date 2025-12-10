"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface BackButtonProps {
  label?: string
  section: "products" | "categories" | "brands" | "variations"
}

export function BackButton({ label = "Back", section }: BackButtonProps) {
  const router = useRouter()

  // Define unique colors for each section
  const sectionColors = {
    products: "bg-[#885204] hover:bg-[#885204]",
    categories: "bg-[#885204] hover:bg-[#885204]",
    brands: "bg-[#885204] hover:bg-[#885204]",
    variations: "bg-[#885204] hover:bg-[#885204]",
  }

  return (
    <Button onClick={() => router.back()} className={`${sectionColors[section]} text-white`} size="sm">
      <ArrowLeft className="h-4 w-4 text-md " />
      {label}
    </Button>
  )
}
