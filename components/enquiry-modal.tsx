"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/app/hooks/use-toast"

interface EnquiryModalProps {
  isOpen: boolean
  onClose: () => void
  productId: string
  productName: string
}

export default function EnquiryModal({ isOpen, onClose, productId, productName }: EnquiryModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setLoading(true)

      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productName,
          ...formData,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to submit enquiry")
      }

      toast({
        title: "Success",
        description: "Your enquiry has been submitted successfully",
      })

      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      })

      onClose()
    } catch (error) {
      console.error("Error submitting enquiry:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit enquiry",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send Enquiry</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Name (Read-only) */}
          <div>
            <Label htmlFor="productName" className="text-sm">
              Product Name
            </Label>
            <Input
              id="productName"
              type="text"
              value={productName}
              disabled
              className="bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Your Name */}
          <div>
            <Label htmlFor="name" className="text-sm">
              Your Name
            </Label>
            <Input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          {/* Your Email */}
          <div>
            <Label htmlFor="email" className="text-sm">
              Your Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
            />
          </div>

          {/* Phone Number */}
          <div>
            <Label htmlFor="phone" className="text-sm">
              Phone Number
            </Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              required
            />
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message" className="text-sm">
              Message
            </Label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us about your requirements..."
              rows={4}
              required
            />
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={loading} className="w-full bg-[#45D1B6] text-white hover:bg-teal-700">
            {loading ? "Submitting..." : "Submit Enquiry"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
