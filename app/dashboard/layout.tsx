import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { UserNav } from "@/components/user-nav"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch user role
  const { data: userData, error: userError } = await supabase.from("users").select("role, full_name, email").eq("id", user.id).single()

  if (!userData) {
    // Handle case where user exists in auth but not in public.users
    console.error("User not found in public.users:", user.id, userError)
    redirect("/login")
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/40">
        <AppSidebar user={userData} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-background px-6">
            <SidebarTrigger />
            <div className="w-full flex-1">
              <h1 className="text-lg font-semibold md:text-xl">
                {userData.role === "admin" ? "Admin Dashboard" : "Distributor Portal"}
              </h1>
            </div>
            <UserNav user={userData} />
          </header>
          <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  )
}
