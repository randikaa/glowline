import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { OrderActions } from "@/components/order-actions"
import { GenerateInvoiceButton } from "@/components/generate-invoice-button"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: quotation } = await supabase
    .from("quotations")
    .select(`
      *,
      distributor:users!quotations_distributor_id_fkey (
        full_name,
        email,
        role
      ),
      items:quotation_items (
        *,
        product:products (
          name,
          image_url
        ),
        variant:product_variants (
          weight
        )
      )
    `)
    .eq("id", id)
    .single()

  if (!quotation) {
    notFound()
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <Button variant="ghost" size="icon" asChild className="self-start">
          <Link href="/dashboard/admin/orders">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Order Details</h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:ml-auto">
          <GenerateInvoiceButton quotation={quotation as any} />
          <OrderActions quotationId={quotation.id} status={quotation.status} currentDiscount={quotation.discount} />
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotation.items.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {item.product?.image_url && (
                          <img
                            src={item.product.image_url || "/placeholder.svg"}
                            alt={item.product.name}
                            className="h-10 w-10 rounded object-cover"
                          />
                        )}
                        <span className="font-medium">{item.product?.name || "Unknown Product"}</span>
                      </div>
                    </TableCell>
                    <TableCell>{item.variant?.weight || "-"}</TableCell>
                    <TableCell className="text-right">Rs. {item.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">Rs. {(item.price * item.quantity).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                {quotation.discount > 0 && (
                  <>
                    <TableRow>
                      <TableCell colSpan={4} className="text-right text-muted-foreground">
                        Subtotal
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        Rs. {(quotation.total_amount / (1 - quotation.discount / 100)).toFixed(2)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={4} className="text-right text-muted-foreground">
                        Discount ({quotation.discount}%)
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        -Rs. {((quotation.total_amount / (1 - quotation.discount / 100)) * (quotation.discount / 100)).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  </>
                )}
                <TableRow>
                  <TableCell colSpan={4} className="text-right font-bold">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-bold text-lg">Rs. {quotation.total_amount?.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Current Status</span>
                <Badge
                  variant={
                    quotation.status === "approved"
                      ? "default"
                      : quotation.status === "pending"
                        ? "secondary"
                        : "destructive"
                  }
                  className="text-base px-3 py-1 capitalize"
                >
                  {quotation.status}
                </Badge>
              </div>
              <Separator className="my-4" />
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Created on</p>
                <p className="font-medium">{new Date(quotation.created_at).toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{quotation.client_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="font-medium">{quotation.client_company || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mobile</p>
                <p className="font-medium">{quotation.client_mobile}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{quotation.client_address || "-"}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distributor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                {/* @ts-ignore */}
                <p className="font-medium">{quotation.distributor?.full_name || "Unknown"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                {/* @ts-ignore */}
                <p className="font-medium">{quotation.distributor?.email}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
