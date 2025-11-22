"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { LayoutDashboard, Package, ShoppingCart, Users, FileText } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface AppSidebarProps {
  user: {
    role: string
    full_name: string | null
    email: string
  }
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname()
  const isAdmin = user.role === "admin"

  const adminRoutes = [
    {
      title: "Dashboard",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      title: "Products",
      url: "/dashboard/admin/products",
      icon: Package,
    },
    {
      title: "Distributors",
      url: "/dashboard/admin/distributors",
      icon: Users,
    },
    {
      title: "Orders",
      url: "/dashboard/admin/orders",
      icon: ShoppingCart,
    },
  ]

  const distributorRoutes = [
    {
      title: "Dashboard",
      url: "/dashboard/distributor",
      icon: LayoutDashboard,
    },
    {
      title: "New Sale",
      url: "/dashboard/distributor/sales/new",
      icon: ShoppingCart,
    },
    {
      title: "My Sales",
      url: "/dashboard/distributor/sales",
      icon: FileText,
    },
  ]

  const routes = isAdmin ? adminRoutes : distributorRoutes

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Package className="h-4 w-4" />
          </div>
          <div className="flex flex-col gap-0.5 leading-none">
            <span className="font-semibold">DMS</span>
            <span className="text-xs text-muted-foreground">v1.0.0</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {routes.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
