"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  BarChart3,
  Settings,
  FileText,
  Library,
  DollarSign,
  Wallet,
  Package,
  Bus,
  UserCircle,
  Menu,
  Receipt,
  HeadphonesIcon,
  MessageCircle,
  CreditCard,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useState } from "react"

export function SchoolNav() {
  const { t } = useAuth()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const navItems = [
    { href: "/school-admin", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/school-admin/students", label: t("students"), icon: GraduationCap },
    { href: "/school-admin/teachers", label: t("teachers"), icon: Users },
    { href: "/school-admin/staff", label: t("staff"), icon: Users },
    { href: "/school-admin/parents", label: t("parents"), icon: UserCircle },
    { href: "/school-admin/classes", label: t("classes"), icon: BookOpen },
    { href: "/school-admin/subjects", label: t("subjects"), icon: Library },
    { href: "/school-admin/attendance", label: t("attendance"), icon: ClipboardCheck },
    { href: "/school-admin/exams", label: t("exams"), icon: FileText },
    { href: "/school-admin/sms", label: "SMS", icon: MessageCircle }, // Added SMS navigation item
    { href: "/school-admin/fees", label: t("fees"), icon: DollarSign },
    { href: "/school-admin/payroll", label: t("payroll"), icon: Wallet },
    { href: "/school-admin/bank-accounts", label: t("bankAccounts"), icon: Wallet },
    { href: "/school-admin/expenses", label: t("expenses"), icon: Receipt },
    { href: "/school-admin/inventory", label: t("store"), icon: Package },
    { href: "/school-admin/transport", label: t("transportManagement"), icon: Bus },
    { href: "/school-admin/reports", label: t("reports"), icon: BarChart3 },
    {
      href: "/school-admin/subscription",
      label: t("language") === "so" ? "Subscription" : "Subscription",
      icon: CreditCard,
    },
    { href: "/school-admin/support", label: t("support"), icon: HeadphonesIcon },
    { href: "/school-admin/settings", label: t("settings"), icon: Settings },
  ]

  const NavItems = ({ onItemClick }: { onItemClick?: () => void }) => (
    <>
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link key={item.href} href={item.href} onClick={onItemClick}>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "gap-2 whitespace-nowrap w-full justify-start",
                isActive ? "bg-primary text-primary-foreground hover:bg-primary/90" : "hover:bg-muted",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        )
      })}
    </>
  )

  return (
    <>
      <div className="md:hidden py-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
              <Menu className="h-4 w-4" />
              {t("menu") || "Menu"}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] sm:w-[320px]">
            <SheetHeader>
              <SheetTitle>{t("navigation") || "Navigation"}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 mt-4">
              <NavItems onItemClick={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <nav className="hidden md:flex flex-wrap gap-1 py-2">
        <NavItems />
      </nav>
    </>
  )
}
