"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  FileText,
  Calendar,
  FileCheck,
  Menu,
  MessageSquare,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useState } from "react"

export function TeacherNav() {
  const { t } = useAuth()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const navItems = [
    {
      href: "/teacher",
      label: t("dashboard"),
      icon: LayoutDashboard,
    },
    {
      href: "/teacher/classes",
      label: t("myClasses"),
      icon: BookOpen,
    },
    {
      href: "/teacher/attendance",
      label: t("attendance"),
      icon: ClipboardCheck,
    },
    {
      href: "/teacher/grades",
      label: t("grades"),
      icon: FileText,
    },
    {
      href: "/teacher/exams",
      label: t("exams"),
      icon: FileCheck,
    },
    {
      href: "/teacher/schedule",
      label: t("schedule"),
      icon: Calendar,
    },
    {
      href: "/teacher/messages",
      label: "Messages",
      icon: MessageSquare,
    },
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
              className={cn(
                "w-full justify-start gap-3 h-11",
                isActive && "bg-primary/10 text-primary hover:bg-primary/20",
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Button>
          </Link>
        )
      })}
    </>
  )

  return (
    <>
      <div className="md:hidden py-2 px-3">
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

      <nav className="hidden md:flex flex-col gap-1 px-3">
        <NavItems />
      </nav>
    </>
  )
}
