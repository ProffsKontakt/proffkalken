"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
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
  Layers,
  FilePlus,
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
    label: "Översikt",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Användare", href: "/admin/users", icon: Users },
      { title: "Produkter", href: "/admin/products", icon: Package },
      { title: "Installatörer", href: "/admin/installers", icon: Wrench },
      { title: "Prissättning", href: "/admin/pricing", icon: Banknote },
      { title: "Prisintervall", href: "/admin/tiered-pricing", icon: Layers },
      { title: "Inloggningslogg", href: "/admin/audit", icon: ClipboardList },
    ],
  },
  {
    label: "Verktyg",
    items: [
      { title: "Ny offert", href: "/offer/ny", icon: FilePlus },
      { title: "Kalkylator", href: "/calculator", icon: Calculator },
    ],
  },
]

const salespersonNavGroups: NavGroup[] = [
  {
    label: "Översikt",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Verktyg",
    items: [
      { title: "Ny offert", href: "/offer/ny", icon: FilePlus },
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
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const isAdminUser = user.role === "admin"
  const navGroups = isAdminUser ? adminNavGroups : salespersonNavGroups

  // Use the pending href for instant highlight, fall back to actual pathname
  const activePath = pendingHref ?? pathname

  function handleNav(href: string, e: React.MouseEvent) {
    e.preventDefault()
    if (href === pathname) return
    setPendingHref(href)
    startTransition(() => {
      router.push(href)
    })
  }

  // Clear pending state once navigation completes (pathname catches up)
  if (pendingHref && pathname === pendingHref && !isPending) {
    setPendingHref(null)
  }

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
                      ? activePath === "/"
                      : activePath.startsWith(item.href)

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                      >
                        <Link
                          href={item.href}
                          onClick={(e) => handleNav(item.href, e)}
                        >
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
