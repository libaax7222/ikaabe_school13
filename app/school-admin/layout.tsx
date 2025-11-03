"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { MessageCircle, X, LogOut, User, CreditCard, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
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
  Receipt,
  HeadphonesIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export default function SchoolAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isLoading, logout, t } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [showSmsModal, setShowSmsModal] = useState(false)
  const [smsBalance, setSmsBalance] = useState(0)
  const [school, setSchool] = useState<any>(null)

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login")
      } else if (user.role !== "school_admin") {
        router.push("/")
      }
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (!user?.schoolId) return

    const smsBalances = JSON.parse(localStorage.getItem("ikaabe_sms_balances") || "{}")
    const currentBalance = smsBalances[user.schoolId] || 0
    setSmsBalance(currentBalance)

    // Load school data for display
    const schoolsData = localStorage.getItem("ikaabe_activated_schools")
    if (schoolsData) {
      const schools = JSON.parse(schoolsData)
      const userSchool = schools.find((s: any) => s.id === user.schoolId)
      setSchool(userSchool)
    }

    // Check if user already dismissed the modal in this session
    const dismissed = sessionStorage.getItem("sms_modal_dismissed")
    if (dismissed !== "true" && currentBalance < 20) {
      setShowSmsModal(true)
    }
  }, [user?.schoolId])

  const handleRequestSms = () => {
    setShowSmsModal(false)
    sessionStorage.setItem("sms_modal_dismissed", "true")
    router.push("/school-admin/sms")
  }

  const handleDismiss = () => {
    setShowSmsModal(false)
    sessionStorage.setItem("sms_modal_dismissed", "true")
  }

  const handleLogout = () => {
    logout()
  }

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
    { href: "/school-admin/messages", label: "Messages", icon: MessageSquare },
    { href: "/school-admin/sms", label: "SMS", icon: MessageCircle },
    { href: "/school-admin/fees", label: t("fees"), icon: DollarSign },
    { href: "/school-admin/payroll", label: t("payroll"), icon: Wallet },
    { href: "/school-admin/bank-accounts", label: t("bankAccounts"), icon: Wallet },
    { href: "/school-admin/expenses", label: t("expenses"), icon: Receipt },
    { href: "/school-admin/inventory", label: t("store"), icon: Package },
    { href: "/school-admin/transport", label: t("transportManagement"), icon: Bus },
    { href: "/school-admin/users", label: "User Management", icon: Users },
    { href: "/school-admin/subscription", label: "Subscription", icon: CreditCard },
    { href: "/school-admin/reports", label: t("reports"), icon: BarChart3 },
    { href: "/school-admin/support", label: t("support"), icon: HeadphonesIcon },
    { href: "/school-admin/settings", label: t("settings"), icon: Settings },
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "school_admin") {
    return null
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-72 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        {/* Logo and School Name */}
        <div
          className="h-20 border-b border-gray-200 flex items-center px-6"
          style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
        >
          <div className="flex items-center gap-3">
            {school?.logo ? (
              <img
                src={school.logo || "/placeholder.svg"}
                alt={school.name}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold text-white">{school?.name || "School"}</h1>
              <p className="text-xs text-green-100">School Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                      isActive ? "text-white shadow-md" : "text-gray-700 hover:bg-gray-100",
                    )}
                    style={isActive ? { background: "linear-gradient(to right, #1b7f3d, #156330)" } : {}}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 transition-transform duration-200",
                        isActive ? "text-white" : "text-gray-500 group-hover:scale-110",
                      )}
                      style={!isActive ? { color: "#1b7f3d" } : {}}
                    />
                    <span className={cn("text-sm font-medium", isActive ? "text-white" : "text-gray-700")}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </nav>

        {/* User Profile Section */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            {/* User Avatar */}
            <div
              className="h-10 w-10 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #1b7f3d, #156330)" }}
            >
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2 text-gray-700 hover:text-red-600 hover:border-red-300 hover:bg-red-50 bg-transparent"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">{children}</main>

      {/* SMS Balance Modal */}
      <AlertDialog open={showSmsModal} onOpenChange={setShowSmsModal}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {/* Modal Icon Background */}
                <div
                  className="h-10 w-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "#f39c1220" }}
                >
                  <MessageCircle className="h-5 w-5" style={{ color: "#f39c12" }} />
                </div>
                <AlertDialogTitle className="text-xl">SMS Balance Low</AlertDialogTitle>
              </div>
            </div>
            <AlertDialogDescription className="text-base pt-4">
              {smsBalance === 0 ? (
                <>
                  You have <span className="font-bold text-red-600">0 SMS credits</span> remaining. Request more credits
                  to continue sending messages to parents and teachers.
                </>
              ) : (
                <>
                  You have only <span className="font-bold text-orange-600">{smsBalance} SMS credits</span> remaining.
                  Request more credits to ensure uninterrupted communication with parents and teachers.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel onClick={handleDismiss} className="mt-0">
              <X className="h-4 w-4 mr-2" />
              Skip for Now
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRequestSms}
              style={{ background: "linear-gradient(to right, #f39c12, #d68910)" }}
              className="hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Request SMS Credits
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
