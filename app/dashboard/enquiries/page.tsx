"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/app/hooks/use-toast"
import { Trash2, Eye } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Enquiry {
  _id: string
  productId: string
  productName: string
  name: string
  email: string
  phone: string
  message: string
  status: "new" | "viewed" | "responded"
  createdAt: string
}

export default function EnquiriesPage() {
  const { toast } = useToast()
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    fetchEnquiries()
  }, [])

  const fetchEnquiries = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/enquiries")
      if (!response.ok) throw new Error("Failed to fetch enquiries")
      const data = await response.json()
      setEnquiries(data)
    } catch (error) {
      console.error("Error fetching enquiries:", error)
      toast({
        title: "Error",
        description: "Failed to load enquiries",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (enquiryId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/enquiries/${enquiryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) throw new Error("Failed to update status")

      setEnquiries((prev) =>
        prev.map((e) => (e._id === enquiryId ? { ...e, status: newStatus as "new" | "viewed" | "responded" } : e)),
      )

      if (selectedEnquiry && selectedEnquiry._id === enquiryId) {
        setSelectedEnquiry({ ...selectedEnquiry, status: newStatus as "new" | "viewed" | "responded" })
      }

      toast({
        title: "Success",
        description: "Status updated successfully",
      })
    } catch (error) {
      console.error("Error updating status:", error)
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (enquiryId: string) => {
    try {
      const response = await fetch(`/api/admin/enquiries/${enquiryId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete enquiry")

      setEnquiries((prev) => prev.filter((e) => e._id !== enquiryId))
      setDeleteConfirm(null)

      if (selectedEnquiry && selectedEnquiry._id === enquiryId) {
        setSelectedEnquiry(null)
      }

      toast({
        title: "Success",
        description: "Enquiry deleted successfully",
      })
    } catch (error) {
      console.error("Error deleting enquiry:", error)
      toast({
        title: "Error",
        description: "Failed to delete enquiry",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800"
      case "viewed":
        return "bg-yellow-100 text-yellow-800"
      case "responded":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="space-y-6 ml-4 mt-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Enquiries Management</h1>
        <p className="text-muted-foreground mt-2">Manage customer enquiries for bulk orders and B2B queries</p>
      </div>

      {/* Stats Card */}
      <Card>
        <CardHeader>
          <CardTitle>Enquiry Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-muted-foreground">New</p>
              <p className="text-2xl font-bold text-blue-600">{enquiries.filter((e) => e.status === "new").length}</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Viewed</p>
              <p className="text-2xl font-bold text-yellow-600">
                {enquiries.filter((e) => e.status === "viewed").length}
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Responded</p>
              <p className="text-2xl font-bold text-green-600">
                {enquiries.filter((e) => e.status === "responded").length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enquiries Table */}
      <Card>
        <CardContent className="pt-6">
          {enquiries.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No enquiries yet</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Customer Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enquiries.map((enquiry) => (
                    <TableRow key={enquiry._id}>
                      <TableCell className="font-medium">{enquiry.productName}</TableCell>
                      <TableCell>{enquiry.name}</TableCell>
                      <TableCell>{enquiry.email}</TableCell>
                      <TableCell>{enquiry.phone}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${getStatusColor(enquiry.status)}`}>
                          {enquiry.status.charAt(0).toUpperCase() + enquiry.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(enquiry.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => setSelectedEnquiry(enquiry)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => setDeleteConfirm(enquiry._id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Enquiry Dialog */}
      <Dialog open={!!selectedEnquiry} onOpenChange={() => setSelectedEnquiry(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enquiry Details</DialogTitle>
            <DialogDescription>Product: {selectedEnquiry?.productName}</DialogDescription>
          </DialogHeader>

          {selectedEnquiry && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Customer Name</p>
                <p className="text-foreground">{selectedEnquiry.name}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground">Email</p>
                <p className="text-foreground">{selectedEnquiry.email}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground">Phone</p>
                <p className="text-foreground">{selectedEnquiry.phone}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground">Message</p>
                <p className="text-foreground whitespace-pre-wrap">{selectedEnquiry.message}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Status</p>
                <Select
                  value={selectedEnquiry.status}
                  onValueChange={(value) => handleStatusChange(selectedEnquiry._id, value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="viewed">Viewed</SelectItem>
                    <SelectItem value="responded">Responded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    handleDelete(selectedEnquiry._id)
                    setSelectedEnquiry(null)
                  }}
                >
                  Delete Enquiry
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this enquiry? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteConfirm) {
                  handleDelete(deleteConfirm)
                }
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
