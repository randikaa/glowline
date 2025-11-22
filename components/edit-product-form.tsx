"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, Plus, Trash2, Upload } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Image from "next/image"

interface Variant {
  id?: string
  weight: string
  stock: number
  price: number
}

interface Product {
  id: string
  name: string
  price: number
  stock: number
  image_url: string | null
  product_variants: Variant[]
}

export function EditProductForm({ product }: { product: Product }) {
  const [loading, setLoading] = useState(false)
  const [variants, setVariants] = useState<Variant[]>(product.product_variants)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(product.image_url)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const addVariant = () => {
    setVariants([...variants, { weight: "", stock: 0, price: 0 }])
  }

  const removeVariant = async (index: number) => {
    const variant = variants[index]
    if (variant.id) {
      // If variant exists in DB, we'll need to delete it
      // For now just remove from UI, actual deletion happens on submit or separate API call
      // To keep it simple, we'll mark for deletion or handle in submit
      // But for this implementation, let's just remove from state and handle in submit
    }
    setVariants(variants.filter((_, i) => i !== index))
  }

  const updateVariant = (index: number, field: keyof Variant, value: string | number) => {
    const newVariants = [...variants]
    newVariants[index] = { ...newVariants[index], [field]: value }
    setVariants(newVariants)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData(e.currentTarget)
      const name = formData.get("name") as string
      const stock = Number.parseInt(formData.get("stock") as string)

      // Calculate base price from variants
      const basePrice = variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : product.price

      let imageUrl = product.image_url

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop()
        const fileName = `${Math.random()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from("products").upload(fileName, imageFile)

        if (uploadError) throw uploadError

        const {
          data: { publicUrl },
        } = supabase.storage.from("products").getPublicUrl(fileName)

        imageUrl = publicUrl
      }

      // Update product
      const { error: productError } = await supabase
        .from("products")
        .update({
          name,
          price: basePrice,
          stock,
          image_url: imageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", product.id)

      if (productError) throw productError

      // Handle variants
      // First delete existing variants that are not in the new list
      const existingVariantIds = product.product_variants.map((v) => v.id)
      const currentVariantIds = variants.filter((v) => v.id).map((v) => v.id)
      const variantsToDelete = existingVariantIds.filter((id) => !currentVariantIds.includes(id))

      if (variantsToDelete.length > 0) {
        await supabase.from("product_variants").delete().in("id", variantsToDelete)
      }

      // Upsert variants
      if (variants.length > 0) {
        const { error: variantsError } = await supabase.from("product_variants").upsert(
          variants.map((v) => ({
            id: v.id,
            product_id: product.id,
            weight: v.weight,
            stock: v.stock,
            price: v.price,
          })),
        )

        if (variantsError) throw variantsError
      }

      toast({
        title: "Success",
        description: "Product updated successfully",
      })

      router.push("/dashboard/admin/products")
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Product</CardTitle>
        <CardDescription>Update product details and variants</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="image">Product Image</Label>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center overflow-hidden bg-muted/50">
                {imagePreview ? (
                  <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                ) : (
                  <Upload className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <Input id="image" type="file" accept="image/*" onChange={handleImageChange} className="max-w-xs" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Product Name</Label>
            <Input id="name" name="name" defaultValue={product.name} required placeholder="e.g. Premium Coffee" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock">Total Stock</Label>
            <Input
              id="stock"
              name="stock"
              type="number"
              min="0"
              defaultValue={product.stock}
              required
              placeholder="0"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Product Variants (Optional)</Label>
              <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                <Plus className="mr-2 h-4 w-4" />
                Add Variant
              </Button>
            </div>

            {variants.map((variant, index) => (
              <div key={index} className="flex items-end gap-4 p-4 border rounded-lg bg-muted/50">
                <div className="flex-1 space-y-2">
                  <Label>Weight/Size</Label>
                  <Input
                    value={variant.weight}
                    onChange={(e) => updateVariant(index, "weight", e.target.value)}
                    placeholder="e.g. 100g"
                    required
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Label>Price (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={variant.price}
                    onChange={(e) => updateVariant(index, "price", Number.parseFloat(e.target.value) || 0)}
                    min="0"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Label>Stock</Label>
                  <Input
                    type="number"
                    value={variant.stock}
                    onChange={(e) => updateVariant(index, "stock", Number.parseInt(e.target.value) || 0)}
                    min="0"
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => removeVariant(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Product
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
