"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { LanguageSwitcher } from "@/components/language-switcher"
import { LogOut, Upload, User } from "lucide-react"
import { useRouter } from "next/navigation"
import type { ReactNode } from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import type { School } from "@/lib/types"

interface DashboardLayoutProps {
  children: ReactNode
  title: string
  navigation?: ReactNode
}

export function DashboardLayout({ children, title, navigation }: DashboardLayoutProps) {
  const { user, logout, t } = useAuth()
  const router = useRouter()
  const [school, setSchool] = useState<School | null>(null)
  const [showPhotoDialog, setShowPhotoDialog] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  useEffect(() => {
    if (user?.schoolId) {
      const storedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
      const userSchool = storedSchools.find((s: School) => s.id === user.schoolId)
      if (userSchool) {
        setSchool(userSchool)
      }
    }
  }, [user?.schoolId])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSavePhoto = () => {
    if (photoPreview && user) {
      // Update user avatar in localStorage
      const storedUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
      const updatedUsers = storedUsers.map((u: any) => (u.email === user.email ? { ...u, avatar: photoPreview } : u))
      localStorage.setItem("ikaabe_users", JSON.stringify(updatedUsers))

      // Update current user in auth context
      const currentUser = JSON.parse(localStorage.getItem("ikaabe_current_user") || "{}")
      currentUser.avatar = photoPreview
      localStorage.setItem("ikaabe_current_user", JSON.stringify(currentUser))

      setShowPhotoDialog(false)
      window.location.reload() // Reload to update avatar
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {school?.logo ? (
                  <img
                    src={school.logo || "/placeholder.svg"}
                    alt={school.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-primary font-bold">IS</span>
                )}
              </div>
              <h1 className="text-xl font-semibold">{school?.name ? `${school.name} | ${title}` : title}</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => user?.role === "teacher" && setShowPhotoDialog(true)}
                  className="relative h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden hover:opacity-80 transition-opacity"
                  title={user?.role === "teacher" ? "Click to upload photo" : ""}
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar || "/placeholder.svg"}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-primary" />
                  )}
                </button>
                <div className="flex flex-col">
                  <span className="text-sm text-muted-foreground">{user?.name}</span>
                  <span className="text-xs text-muted-foreground capitalize">{user?.role?.replace("_", " ")}</span>
                </div>
              </div>
              <LanguageSwitcher />
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                {t("logout")}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {navigation && (
        <div className="border-b bg-white">
          <div className="container mx-auto px-4">{navigation}</div>
        </div>
      )}

      <main className="container mx-auto px-4 py-6">{children}</main>

      <Dialog open={showPhotoDialog} onOpenChange={setShowPhotoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("uploadPhoto") || "Upload Profile Photo"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="photo">{t("selectPhoto") || "Select Photo"}</Label>
              <Input id="photo" type="file" accept="image/*" onChange={handlePhotoUpload} className="mt-2" />
            </div>
            {photoPreview && (
              <div className="flex justify-center">
                <img
                  src={photoPreview || "/placeholder.svg"}
                  alt="Preview"
                  className="h-32 w-32 rounded-full object-cover border-4 border-primary/20"
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowPhotoDialog(false)}>
                {t("cancel") || "Cancel"}
              </Button>
              <Button onClick={handleSavePhoto} disabled={!photoPreview}>
                <Upload className="h-4 w-4 mr-2" />
                {t("save") || "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
