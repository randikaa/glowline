import { createClient } from "@/lib/supabase/server"

export default async function DebugProductsPage() {
  const supabase = await createClient()

  const { data: products, error } = await supabase
    .from("products")
    .select(`
      *,
      product_variants (*)
    `)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug: All Products</h1>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
          <p className="font-bold text-red-800">Error:</p>
          <pre className="text-sm">{JSON.stringify(error, null, 2)}</pre>
        </div>
      )}

      <div className="bg-gray-50 border rounded p-4">
        <p className="font-bold mb-2">Products ({products?.length || 0}):</p>
        <pre className="text-xs overflow-auto">{JSON.stringify(products, null, 2)}</pre>
      </div>
    </div>
  )
}
