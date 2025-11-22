import { createClient } from "@/lib/supabase/server"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default async function SalesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: quotations } = await supabase
    .from("quotations")
    .select("*")
    .eq("distributor_id", user?.id!)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Sales & Quotations</h1>
        <Button asChild>
          <Link href="/dashboard/distributor/sales/new">
            <Plus className="mr-2 h-4 w-4" /> New Sale
          </Link>
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotations?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  No sales found. Create your first one!
                </TableCell>
              </TableRow>
            ) : (
              quotations?.map((quotation) => (
                <TableRow key={quotation.id}>
                  <TableCell className="font-medium">{quotation.client_name}</TableCell>
                  <TableCell>{quotation.client_company || "-"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        quotation.status === "approved"
                          ? "default"
                          : quotation.status === "pending"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {quotation.status}
                    </Badge>
                  </TableCell>
                  <TableCell>Rs. {quotation.total_amount?.toFixed(2)}</TableCell>
                  <TableCell>{new Date(quotation.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
