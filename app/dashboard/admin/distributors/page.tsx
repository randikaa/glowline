import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Mail, Calendar, Users } from "lucide-react"
import Link from "next/link"

export default async function DistributorsPage() {
  const supabase = await createClient()

  const { data: distributors } = await supabase
    .from("users")
    .select("*")
    .eq("role", "distributor")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Distributors</h1>
          <p className="text-sm text-muted-foreground hidden sm:block">Manage distributor accounts</p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/dashboard/admin/distributors/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Distributor
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {distributors?.map((distributor) => (
          <Card key={distributor.id}>
            <CardHeader>
              <CardTitle className="text-lg">{distributor.full_name || "No Name"}</CardTitle>
              <CardDescription className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {distributor.email}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-3 w-3" />
                Joined {new Date(distributor.created_at).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}

        {!distributors || distributors.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No distributors yet</p>
              <Button asChild className="mt-4" variant="outline">
                <Link href="/dashboard/admin/distributors/new">Add First Distributor</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}
