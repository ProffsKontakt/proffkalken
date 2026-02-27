"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Package,
  Wrench,
  Banknote,
  Calculator,
  FileText,
  Sun,
  ClipboardList,
} from "lucide-react"
import type { Profile } from "@/lib/types/roles"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { UserNav } from "@/components/user-nav"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const adminNavGroups: NavGroup[] = [
  {
    label: "Oversikt",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Anvandare", href: "/admin/users", icon: Users },
      { title: "Produkter", href: "/admin/products", icon: Package },
      { title: "Installatorer", href: "/admin/installers", icon: Wrench },
      { title: "Prissattning", href: "/admin/pricing", icon: Banknote },
      { title: "Inloggningslogg", href: "/admin/audit", icon: ClipboardList },
    ],
  },
  {
    label: "Verktyg",
    items: [
      { title: "Kalkylator", href: "/calculator", icon: Calculator },
    ],
  },
]

const salespersonNavGroups: NavGroup[] = [
  {
    label: "Oversikt",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Verktyg",
    items: [
      { title: "Kalkylator", href: "/calculator", icon: Calculator },
      { title: "Mina offerter", href: "/quotes", icon: FileText },
    ],
  },
]

interface AppSidebarProps {
  user: Profile
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname()
  const isAdminUser = user.role === "admin"
  const navGroups = isAdminUser ? adminNavGroups : salespersonNavGroups

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-primary" />
          <span className="text-lg font-semibold tracking-tight">
            ProffsKontakt
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href)

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                      >
                        <Link href={item.href}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <UserNav user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
