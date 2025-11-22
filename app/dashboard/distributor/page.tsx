import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ShoppingCart, DollarSign, Users } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"

export default async function DistributorDashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch basic stats
  const { count: quotationsCount } = await supabase
    .from("quotations")
    .select("*", { count: "exact", head: true })
    .eq("distributor_id", user?.id!)

  const { count: pendingCount } = await supabase
    .from("quotations")
    .select("*", { count: "exact", head: true })
    .eq("distributor_id", user?.id!)
    .eq("status", "pending")

  const { data: sales } = await supabase.from("sales").select("commission_amount").eq("distributor_id", user?.id!)

  const totalCommission = sales?.reduce((sum, sale) => sum + (sale.commission_amount || 0), 0) || 0

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quotations</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quotationsCount || 0}</div>
            <p className="text-xs text-muted-foreground">Lifetime orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rs. {totalCommission.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Earned from approved sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount || 0}</div>
            <p className="text-xs text-muted-foreground">Waiting for admin</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard/distributor/sales/new">
                <Plus className="mr-2 h-4 w-4" /> Create New Sale
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {/* We could map recent activities here */}
              <p className="text-sm text-muted-foreground">Your recent sales and quotation updates will appear here.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
