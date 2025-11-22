"use client"

import * as React from "react"
import { ChevronsUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { createClient } from "@/lib/supabase/client"
import type { Product, ProductVariant } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

interface ProductWithVariants extends Product {
  variants: ProductVariant[]
}

interface ProductSelectorProps {
  onSelect: (product: ProductWithVariants, variant: ProductVariant | null) => void
}

export function ProductSelector({ onSelect }: ProductSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [products, setProducts] = React.useState<ProductWithVariants[]>([])
  const [loading, setLoading] = React.useState(false)
  const [search, setSearch] = React.useState("")

  const supabase = createClient()

  React.useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from("products")
        .select("*, variants:product_variants(*)")
        .ilike("name", `%${search}%`)
        .limit(10)

      if (data) {
        setProducts(data as ProductWithVariants[])
      }
      setLoading(false)
    }

    const timer = setTimeout(fetchProducts, 300)
    return () => clearTimeout(timer)
  }, [search, supabase])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-transparent"
        >
          Select product...
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput placeholder="Search products..." value={search} onValueChange={setSearch} />
          <CommandList>
            <CommandEmpty>No product found.</CommandEmpty>
            <CommandGroup heading="Products">
              {products.map((product) => (
                <React.Fragment key={product.id}>
                  <CommandItem
                    onSelect={() => {
                      if (product.variants && product.variants.length > 0) {
                        // If has variants, don't select yet, expand or something?
                        // For simplicity, we'll just require clicking the variant if available
                        // Or we can just treat the main product as selectable if it has stock?
                        // Let's show variants as separate selectable items under the product
                      } else {
                        onSelect(product, null)
                        setOpen(false)
                      }
                    }}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      {product.image_url && (
                        <img
                          src={product.image_url || "/placeholder.svg"}
                          alt={product.name}
                          className="h-8 w-8 rounded object-cover"
                        />
                      )}
                      <span>{product.name}</span>
                    </div>
                    {!product.variants?.length && <Badge variant="secondary">Rs. {product.price}</Badge>}
                  </CommandItem>
                  {product.variants?.map((variant) => (
                    <CommandItem
                      key={variant.id}
                      onSelect={() => {
                        onSelect(product, variant)
                        setOpen(false)
                      }}
                      className="pl-8 flex items-center justify-between text-sm text-muted-foreground"
                    >
                      <span>{variant.weight}</span>
                      <Badge variant="outline">Rs. {variant.price}</Badge>
                    </CommandItem>
                  ))}
                </React.Fragment>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
