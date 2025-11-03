"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { TeacherNav } from "@/components/teacher-nav"
import { GraduationCap, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push("/login")
    } else if (user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router, isLoading])

  if (isLoading || !user || user.role !== "teacher") {
    return null
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border bg-white shadow-sm">
        {/* Sidebar Header */}
        <div
          className="flex h-16 items-center gap-3 border-b border-border px-6"
          style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white">{user.schoolName || "School"}</span>
            <span className="text-xs text-white/80">Teacher Portal</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <TeacherNav />
        </nav>

        {/* User Profile Section */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 mb-3">
            {/* User Avatar */}
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-white font-semibold"
              style={{ background: "linear-gradient(135deg, #1b7f3d, #156330)" }}
            >
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-600">Teacher</p>
            </div>
          </div>
          <Button
            onClick={logout}
            variant="outline"
            className="w-full justify-start gap-2 border-2 hover:bg-gray-50 bg-transparent"
            style={{
              borderColor: "#1b7f3d",
              color: "#1b7f3d",
            }}
          >
            <LogOut className="h-4 w-4" />
            Ka Bax
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto p-6">{children}</div>
      </main>
    </div>
  )
}
