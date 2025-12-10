"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/app/hooks/use-toast";

interface IBrand {
  _id?: string;
  name: string;
  image: string;
  bgColor: string;
}

export default function EditBrandClientPage({ id }: { id: string }) {
  const isNew = id === "new";
  const router = useRouter();
  const { toast } = useToast();

  const [data, setData] = useState<IBrand>({
    name: "",
    image: "",
    bgColor: "",
  });
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isNew) {
      fetchBrand();
    } else {
      setIsLoading(false);
    }
  }, [id]);

  const fetchBrand = async () => {
    try {
      const res = await fetch(`/api/admin/brands/${id}`);
      if (!res.ok) throw new Error("Failed to fetch brand");
      const brand = await res.json();
      setData(brand);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not load brand",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!data.name || !data.image || !data.bgColor) {
      toast({
        title: "Validation Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const url = isNew ? `/api/admin/brands` : `/api/admin/brands/${id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to save");
      }

      toast({ title: isNew ? "Brand Created" : "Brand Updated" });
      router.push("/dashboard/brand");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-60">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="ml-4 text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-10 py-16">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="outline" size="icon" asChild className="hover:bg-blue-600 hover:text-white">
            <Link href="/dashboard/brand">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold">{isNew ? "Create Brand" : "Edit Brand"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/dashboard/brand")} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="brand-form" disabled={isSaving} className="bg-blue-600 text-white">
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <form id="brand-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">Brand Name</Label>
          <Input
            id="name"
            name="name"
            value={data.name}
            onChange={handleChange}
            placeholder="e.g. Nike"
            disabled={isSaving}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Image URL</Label>
          <Input
            id="image"
            name="image"
            value={data.image}
            onChange={handleChange}
            placeholder="https://example.com/logo.png"
            disabled={isSaving}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bgColor">Background Color (e.g. bg-blue-500)</Label>
          <Input
            id="bgColor"
            name="bgColor"
            value={data.bgColor}
            onChange={handleChange}
            placeholder="e.g. bg-red-500"
            disabled={isSaving}
          />
        </div>
      </form>
    </div>
  );
}
