"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Check, X, Loader2, Percent } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface OrderActionsProps {
  quotationId: string
  status: string
  currentDiscount?: number
}

export function OrderActions({ quotationId, status, currentDiscount = 0 }: OrderActionsProps) {
  const [loading, setLoading] = useState(false)
  const [discountOpen, setDiscountOpen] = useState(false)
  const [discount, setDiscount] = useState(currentDiscount.toString())
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleApplyDiscount = async () => {
    setLoading(true)
    try {
      const discountValue = parseFloat(discount) || 0
      
      if (discountValue < 0 || discountValue > 100) {
        throw new Error("Discount must be between 0 and 100")
      }

      // Fetch quotation to recalculate total
      const { data: quotation, error: fetchError } = await supabase
        .from("quotations")
        .select("*, items:quotation_items(*)")
        .eq("id", quotationId)
        .single()

      if (fetchError) throw fetchError

      // Calculate subtotal from items
      const subtotal = quotation.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
      
      // Apply discount
      const totalAmount = subtotal * (1 - discountValue / 100)

      const { error } = await supabase
        .from("quotations")
        .update({ 
          discount: discountValue,
          total_amount: totalAmount
        })
        .eq("id", quotationId)

      if (error) throw error

      toast({
        title: "Discount Applied",
        description: `${discountValue}% discount has been applied to the order.`,
      })

      setDiscountOpen(false)
      router.refresh()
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

  const handleStatusUpdate = async (newStatus: "approved" | "rejected") => {
    setLoading(true)
    try {
      // Fetch the quotation first to get details for the sale record
      const { data: quotation, error: fetchError } = await supabase
        .from("quotations")
        .select("*")
        .eq("id", quotationId)
        .single()

      if (fetchError) throw fetchError

      const { error } = await supabase.from("quotations").update({ status: newStatus }).eq("id", quotationId)

      if (error) throw error

      if (newStatus === "approved" && quotation) {
        // Calculate commission (e.g., 10% of total) - simplistic logic for now
        const commission = (quotation.total_amount || 0) * 0.1

        const { error: saleError } = await supabase.from("sales").insert({
          quotation_id: quotationId,
          distributor_id: quotation.distributor_id,
          total_amount: quotation.total_amount,
          commission_amount: commission,
          sale_date: new Date().toISOString(),
        })

        if (saleError) {
          console.error("Error creating sale:", saleError)
          toast({
            title: "Warning",
            description: "Order approved but sale record creation failed.",
            variant: "destructive",
          })
        }
      }

      toast({
        title: `Order ${newStatus}`,
        description: `The order has been successfully ${newStatus}.`,
      })

      router.refresh()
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

  // Only show actions for pending orders
  if (status !== "pending") {
    return null
  }

  return (
    <div className="flex items-center gap-2">
      <Dialog open={discountOpen} onOpenChange={setDiscountOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={loading}>
            <Percent className="mr-2 h-4 w-4" />
            {currentDiscount > 0 ? `Discount (${currentDiscount}%)` : "Apply Discount"}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply Discount</DialogTitle>
            <DialogDescription>
              Enter a discount percentage to apply to this order. The total will be recalculated automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="discount">Discount Percentage</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0"
              />
              <p className="text-sm text-muted-foreground">Enter a value between 0 and 100</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscountOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleApplyDiscount} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Apply Discount
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button
        onClick={() => handleStatusUpdate("approved")}
        disabled={loading}
        className="bg-green-600 hover:bg-green-700"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
        Approve
      </Button>
      <Button variant="destructive" onClick={() => handleStatusUpdate("rejected")} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <X className="mr-2 h-4 w-4" />}
        Reject
      </Button>
    </div>
  )
}
