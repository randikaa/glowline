import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { EditProductForm } from "@/components/edit-product-form"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: product, error } = await supabase
    .from("products")
    .select(`
      *,
      product_variants (*)
    `)
    .eq("id", id)
    .single()

  if (error || !product) {
    console.error("Product fetch error:", error)
    notFound()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <EditProductForm product={product} />
    </div>
  )
}
