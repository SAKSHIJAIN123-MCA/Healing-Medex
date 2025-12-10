"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

interface ITrustBadge {
  _id?: string
  src: string
  alt: string
  text: string
}

interface TrustBadgesProps {
  variant?: "default" | "footer"
  showHeading?: boolean
  title?: string
  showText?: boolean // controls label chips visibility
  size?: number // icon size (square for compact mode)
}

// Default badges
const defaultBadges: ITrustBadge[] = [
  { src: "/mcafee.png", alt: "McAfee Secure", text: "Original Product" },
  { src: "/aws.png", alt: "Amazon Web Services", text: "24/7 Service" },
  { src: "/delivery.png", alt: "Fast Delivery", text: "Get Fast Delivery" },
  { src: "/ssl.png", alt: "SSL Certified", text: "SSL Certified" },
  { src: "/secured.png", alt: "Secured Packaging", text: "Secured Packaging" },
  { src: "/lowest price.jpg", alt: "Lowest Price", text: "Lowest Price" },
  { src: "/world wide.jpg", alt: "World Wide Shipping", text: "World Wide Shipping" },
]

export default function TrustBadges({
  variant = "default",
  showHeading = true,
  title = "CERTIFICATIONS",
  showText = true,
  size = 80, // default bada size
}: TrustBadgesProps) {
  const [badges, setBadges] = useState<ITrustBadge[]>(defaultBadges)

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const res = await fetch("/api/admin/trustbadge", { cache: "no-store" })
        const data = await res.json()

        if (Array.isArray(data.badges) && data.badges.length > 0) {
          setBadges(data.badges)
        } else {
          setBadges(defaultBadges)
        }
      } catch (error) {
        console.error("Failed to fetch trust badges:", error)
        setBadges(defaultBadges)
      }
    }

    fetchBadges()
  }, [])

  const isFooter = variant === "footer"
  const containerClasses = isFooter
    ? showText
      ? "bg-transparent py-8 px-4 sm:px-6 lg:px-8"
      : "bg-transparent p-0"
    : "bg-white py-12 px-4 sm:px-6 lg:px-8"
  const headingClasses = isFooter
    ? "text-center text-3xl font-semibold text-white mb-10"
    : "text-center text-3xl font-semibold text-blue-500 mb-10"

  return (
    <div className={containerClasses}>
      {showHeading && <h2 className={headingClasses}>{title}</h2>}

      {/* grid of 3 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 space-x-2 justify-items-center">
        {badges.slice(0, 6).map((badge, index) => (
          <div
            key={index}
            className={
              showText
                ? `flex flex-col items-center text-sm font-medium ${
                    isFooter ? "text-white" : "text-gray-700"
                  }`
                : "flex items-center"
            }
          >
            <Image
              src={badge.src || "/placeholder.svg"}
              alt={badge.alt}
              width={size}
              height={size}
              className={`${showText ? "mb-3" : ""} object-contain`}
            />
            {showText && (
              <span
                className={`${
                  isFooter ? "bg-white/10 text-white" : "bg-gray-100"
                } px-1 py-1 rounded text-center whitespace-nowrap text-base`}
              >
                {badge.text}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
