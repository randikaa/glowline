"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ProductSelector } from "@/components/product-selector"
import { createClient } from "@/lib/supabase/client"
import type { Product, ProductVariant } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface CartItem {
  productId: string
  variantId: string | null
  name: string
  variantName: string | null
  price: number
  quantity: number
  maxStock: number
}

export default function NewSalePage() {
  const [clientName, setClientName] = useState("")
  const [clientCompany, setClientCompany] = useState("")
  const [clientMobile, setClientMobile] = useState("")
  const [clientAddress, setClientAddress] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleAddProduct = (product: Product, variant: ProductVariant | null) => {
    const existingItem = cart.find((item) => item.productId === product.id && item.variantId === (variant?.id || null))

    if (existingItem) {
      toast({
        title: "Product already in cart",
        description: "You can update the quantity in the table below.",
        variant: "destructive",
      })
      return
    }

    setCart([
      ...cart,
      {
        productId: product.id,
        variantId: variant?.id || null,
        name: product.name,
        variantName: variant?.weight || null,
        price: variant ? variant.price : product.price,
        quantity: 1,
        maxStock: variant ? variant.stock : product.stock,
      },
    ])
  }

  const updateQuantity = (index: number, newQuantity: number) => {
    const newCart = [...cart]
    const item = newCart[index]

    if (newQuantity > item.maxStock) {
      toast({
        title: "Insufficient stock",
        description: `Only ${item.maxStock} items available.`,
        variant: "destructive",
      })
      return
    }

    if (newQuantity < 1) return

    item.quantity = newQuantity
    setCart(newCart)
  }

  const removeItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handleSubmit = async () => {
    if (!clientName || !clientMobile || cart.length === 0) {
      toast({
        title: "Missing information",
        description: "Please fill in client details and add items to the cart.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) throw new Error("Not authenticated")

      // Create Quotation
      const { data: quotation, error: quotationError } = await supabase
        .from("quotations")
        .insert({
          distributor_id: userData.user.id,
          client_name: clientName,
          client_company: clientCompany,
          client_mobile: clientMobile,
          client_address: clientAddress,
          status: "pending",
          total_amount: calculateTotal(),
          discount: 0,
        })
        .select()
        .single()

      if (quotationError) throw quotationError

      // Create Quotation Items
      const items = cart.map((item) => ({
        quotation_id: quotation.id,
        product_id: item.productId,
        variant_id: item.variantId,
        quantity: item.quantity,
        price: item.price,
      }))

      const { error: itemsError } = await supabase.from("quotation_items").insert(items)

      if (itemsError) throw itemsError

      toast({
        title: "Success",
        description: "Quotation created successfully.",
      })

      router.push("/dashboard/distributor/sales")
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">New Sale / Quotation</h1>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Client Name</Label>
              <Input
                id="name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="company">Company (Optional)</Label>
              <Input
                id="company"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                placeholder="Enter company name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mobile">Mobile Number</Label>
              <Input
                id="mobile"
                value={clientMobile}
                onChange={(e) => setClientMobile(e.target.value)}
                placeholder="Enter mobile number"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Enter address"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Products</CardTitle>
          </CardHeader>
          <CardContent>
            <ProductSelector onSelect={handleAddProduct} />
            <div className="mt-4 text-sm text-muted-foreground">
              Select products to add them to the cart. You can adjust quantities below.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Items</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Variant</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                    No items added yet.
                  </TableCell>
                </TableRow>
              ) : (
                cart.map((item, index) => (
                  <TableRow key={`${item.productId}-${item.variantId || "base"}`}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.variantName || "-"}</TableCell>
                    <TableCell>Rs. {item.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 bg-transparent"
                          onClick={() => updateQuantity(index, item.quantity - 1)}
                        >
                          -
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 bg-transparent"
                          onClick={() => updateQuantity(index, item.quantity + 1)}
                        >
                          +
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>Rs. {(item.price * item.quantity).toFixed(2)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4">
            <div className="text-lg font-semibold text-center sm:text-right">Total: Rs. {calculateTotal().toFixed(2)}</div>
            <Button onClick={handleSubmit} disabled={loading || cart.length === 0} className="w-full sm:w-auto">
              {loading ? "Creating..." : "Create Quotation"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
