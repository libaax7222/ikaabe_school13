"use client"

import type React from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, Lock, Building2, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { School } from "@/lib/types"

export default function SettingsPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [school, setSchool] = useState<School | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    nameAr: "",
    email: "",
    phone: "",
    address: "",
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, router])

  useEffect(() => {
    if (user?.schoolId) {
      const storedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
      const userSchool = storedSchools.find((s: School) => s.id === user.schoolId)
      if (userSchool) {
        setSchool(userSchool)
        setFormData({
          name: userSchool.name || "",
          nameAr: userSchool.nameAr || "",
          email: userSchool.email || "",
          phone: userSchool.phone || "",
          address: userSchool.address || "",
        })
        setLogoPreview(userSchool.logo || null)
      }
    }
  }, [user?.schoolId])

  if (!user || user.role !== "school_admin") {
    return null
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault()

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast({
        title: "Khalad",
        description: "Fadlan buuxi dhammaan goobaha",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Khalad",
        description: "Password-ka cusub iyo xaqiijinta ma isku mid aha",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Khalad",
        description: "Password-ka cusub waa in uu ka badan yahay 6 xaraf",
        variant: "destructive",
      })
      return
    }

    // Verify current password
    if (user.password !== passwordData.currentPassword) {
      toast({
        title: "Khalad",
        description: "Password-ka hadda jira ma sax aha",
        variant: "destructive",
      })
      return
    }

    // Update password in localStorage
    const storedUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
    const updatedUsers = storedUsers.map((u: any) =>
      u.email === user.email ? { ...u, password: passwordData.newPassword } : u,
    )
    localStorage.setItem("ikaabe_users", JSON.stringify(updatedUsers))

    toast({
      title: "Guul",
      description: "Password-ka si guul leh ayaa loo beddelay",
    })

    // Reset form
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!school) return

    const storedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const updatedSchools = storedSchools.map((s: School) =>
      s.id === school.id
        ? {
            ...s,
            name: formData.name,
            nameAr: formData.nameAr,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            logo: logoPreview || s.logo,
          }
        : s,
    )
    localStorage.setItem("ikaabe_activated_schools", JSON.stringify(updatedSchools))

    toast({
      title: "Guul",
      description: "Xogta dugsiga si guul leh ayaa loo cusbooneysiiyay",
    })

    setTimeout(() => {
      window.location.reload()
    }, 1000)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dejinta</h1>
        <p className="text-muted-foreground">Maamul xogta dugsiga iyo password-kaaga</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Bedel Password-ka
          </CardTitle>
          <CardDescription>Bedel password-kaaga si aad u ilaaliso xisaabkaaga</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handlePasswordChange}>
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Password-ka Hadda Jira</Label>
              <Input
                id="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                placeholder="Geli password-ka hadda jira"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Password-ka Cusub</Label>
              <Input
                id="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="Geli password-ka cusub"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Xaqiiji Password-ka Cusub</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                placeholder="Ku celi password-ka cusub"
              />
            </div>

            <Button
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Bedel Password-ka
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Xogta Dugsiga
          </CardTitle>
          <CardDescription>Cusboonaysii xogta aasaasiga ah ee dugsiga</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="logo">Calaamadda Dugsiga</Label>
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-border">
                  {logoPreview ? (
                    <img
                      src={logoPreview || "/placeholder.svg"}
                      alt="Calaamadda dugsiga"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-primary font-bold text-2xl">
                      {formData.name.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <Input id="logo" type="file" accept="image/*" onChange={handleLogoUpload} className="max-w-xs" />
                  <p className="text-xs text-muted-foreground mt-1">
                    Soo rar calaamadda dugsiga (la taliyaa: sawir oo labajibbaaran)
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="schoolName">Magaca Dugsiga (English)</Label>
                <Input
                  id="schoolName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Geli magaca dugsiga"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="schoolNameSomali">Magaca Dugsiga (Somali)</Label>
                <Input
                  id="schoolNameSomali"
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="Geli magaca dugsiga Soomaali"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Geli email-ka"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefoon</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Geli lambarka telefoonka"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Cinwaanka</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Geli cinwaanka dugsiga"
              />
            </div>

            <Button
              type="submit"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              Kaydi Isbeddelka
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
