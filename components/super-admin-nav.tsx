"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Building2,
  BarChart3,
  CreditCard,
  MessageSquare,
  Settings,
  HeadphonesIcon,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Users,
  Bell,
  MessageCircle,
  RefreshCw,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/lib/auth-context"
import { useState } from "react"

interface NavItem {
  href?: string
  label: string
  icon: any
  children?: NavItem[]
}

export function SuperAdminNav() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const [expandedItems, setExpandedItems] = useState<string[]>(["schools", "payments", "communication"])

  const navItems: NavItem[] = [
    {
      href: "/super-admin",
      label: t("dashboard"),
      icon: LayoutDashboard,
    },
    {
      label: t("schools"),
      icon: Building2,
      children: [
        { href: "/super-admin/schools", label: t("allSchools"), icon: Users },
        { href: "/super-admin/analytics", label: t("analytics"), icon: BarChart3 },
      ],
    },
    {
      href: "/super-admin/users",
      label: "User Management",
      icon: Users,
    },
    {
      href: "/super-admin/restore",
      label: "Soo Celinta Xogta",
      icon: RefreshCw,
    },
    {
      label: t("payments"),
      icon: DollarSign,
      children: [
        { href: "/super-admin/subscriptions", label: t("subscriptions"), icon: CreditCard },
        { href: "/super-admin", label: t("paymentReminders"), icon: Bell },
      ],
    },
    {
      label: t("communication"),
      icon: MessageSquare,
      children: [
        { href: "/super-admin/messages", label: t("messages"), icon: MessageSquare },
        { href: "/super-admin/sms", label: "SMS Management", icon: MessageCircle },
        { href: "/super-admin/sms-settings", label: "SMS Settings", icon: Settings },
        { href: "/super-admin/support-settings", label: t("supportSettings"), icon: HeadphonesIcon },
      ],
    },
    {
      href: "/super-admin/settings",
      label: t("settings"),
      icon: Settings,
    },
  ]

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => (prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]))
  }

  const renderNavItem = (item: NavItem, level = 0) => {
    const Icon = item.icon
    const isExpanded = expandedItems.includes(item.label)
    const hasChildren = item.children && item.children.length > 0
    const isActive = pathname === item.href

    if (hasChildren) {
      return (
        <div key={item.label} className="space-y-1">
          <Button
            variant="ghost"
            onClick={() => toggleExpand(item.label)}
            className={cn("w-full justify-start gap-3 h-11", level > 0 && "pl-8")}
          >
            <Icon className="h-5 w-5" />
            <span className="flex-1 text-left">{item.label}</span>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
          {isExpanded && (
            <div className="ml-4 space-y-1 border-l-2 border-border pl-2">
              {item.children?.map((child) => renderNavItem(child, level + 1))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link key={item.href} href={item.href || "#"}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-11",
            level > 0 && "pl-8",
            isActive && "bg-primary/10 text-primary hover:bg-primary/20",
          )}
        >
          <Icon className="h-5 w-5" />
          <span>{item.label}</span>
        </Button>
      </Link>
    )
  }

  return <nav className="flex flex-col gap-1 px-3">{navItems.map((item) => renderNavItem(item))}</nav>
}
