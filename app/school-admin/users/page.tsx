"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Users, Plus, Edit, Trash2, UserCircle, Mail, Key } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SchoolAdminUser {
  id: string
  name: string
  email: string
  password: string
  role: string
  createdAt: string
  createdBy: string
}

export default function SchoolAdminUsersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [schoolAdmins, setSchoolAdmins] = useState<SchoolAdminUser[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedAdmin, setSelectedAdmin] = useState<SchoolAdminUser | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "school_admin",
  })

  useEffect(() => {
    if (user?.schoolId) {
      loadSchoolAdmins()
    }
  }, [user?.schoolId])

  const loadSchoolAdmins = () => {
    const admins = JSON.parse(localStorage.getItem(`ikaabe_school_admins_${user?.schoolId}`) || "[]")
    setSchoolAdmins(admins)
  }

  const handleAddAdmin = () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast({
        title: "Khalad",
        description: "Fadlan buuxi dhammaan goobaha",
        variant: "destructive",
      })
      return
    }

    const newAdmin: SchoolAdminUser = {
      id: `school_admin_${Date.now()}`,
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      createdAt: new Date().toISOString(),
      createdBy: user?.id || "system",
    }

    const admins = [...schoolAdmins, newAdmin]
    localStorage.setItem(`ikaabe_school_admins_${user?.schoolId}`, JSON.stringify(admins))
    setSchoolAdmins(admins)

    // Also add to ikaabe_users for login
    const allUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
    allUsers.push({
      email: newAdmin.email,
      password: newAdmin.password,
      name: newAdmin.name,
      role: "school_admin",
      schoolId: user?.schoolId,
    })
    localStorage.setItem("ikaabe_users", JSON.stringify(allUsers))

    toast({
      title: "Guul!",
      description: "Maamule cusub ayaa lagu daray",
    })

    setShowAddDialog(false)
    setFormData({ name: "", email: "", password: "", role: "school_admin" })
  }

  const handleEditAdmin = () => {
    if (!selectedAdmin || !formData.name || !formData.email) {
      return
    }

    const updatedAdmin = {
      ...selectedAdmin,
      name: formData.name,
      email: formData.email,
      password: formData.password || selectedAdmin.password,
      role: formData.role,
    }

    const admins = schoolAdmins.map((a) => (a.id === selectedAdmin.id ? updatedAdmin : a))
    localStorage.setItem(`ikaabe_school_admins_${user?.schoolId}`, JSON.stringify(admins))
    setSchoolAdmins(admins)

    // Update in ikaabe_users
    const allUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
    const updatedUsers = allUsers.map((u: any) =>
      u.email === selectedAdmin.email
        ? {
            ...u,
            name: updatedAdmin.name,
            email: updatedAdmin.email,
            password: updatedAdmin.password,
          }
        : u,
    )
    localStorage.setItem("ikaabe_users", JSON.stringify(updatedUsers))

    toast({
      title: "Guul!",
      description: "Macluumaadka maamulaha waa la cusbooneysiiyay",
    })

    setShowEditDialog(false)
    setSelectedAdmin(null)
    setFormData({ name: "", email: "", password: "", role: "school_admin" })
  }

  const handleDeleteAdmin = (admin: SchoolAdminUser) => {
    if (!confirm(`Ma hubtaa inaad tirtirto ${admin.name}?`)) return

    const admins = schoolAdmins.filter((a) => a.id !== admin.id)
    localStorage.setItem(`ikaabe_school_admins_${user?.schoolId}`, JSON.stringify(admins))
    setSchoolAdmins(admins)

    // Remove from ikaabe_users
    const allUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
    const updatedUsers = allUsers.filter((u: any) => u.email !== admin.email)
    localStorage.setItem("ikaabe_users", JSON.stringify(updatedUsers))

    toast({
      title: "Guul!",
      description: "Maamulaha waa la tirtiray",
    })
  }

  const openEditDialog = (admin: SchoolAdminUser) => {
    setSelectedAdmin(admin)
    setFormData({
      name: admin.name,
      email: admin.email,
      password: "",
      role: admin.role,
    })
    setShowEditDialog(true)
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Maamulka Isticmaalayaasha</h1>
          <p className="text-muted-foreground mt-1">Maamul isticmaalayaasha dugsiga iyo gelitaankooda</p>
        </div>
        <Button
          onClick={() => setShowAddDialog(true)}
          style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
          className="hover:opacity-90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ku Dar Maamule
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Maamulayaasha Dugsiga
          </CardTitle>
          <CardDescription>Dhammaan isticmaalayaasha maamulka dugsiga</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {schoolAdmins.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Wali ma jiraan maamulayaal. Ku dar mid si aad u bilowdo.
              </div>
            ) : (
              schoolAdmins.map((admin) => (
                <div
                  key={admin.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="h-12 w-12 rounded-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #1b7f3d, #f39c12)" }}
                    >
                      <UserCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{admin.name}</h3>
                      <p className="text-sm text-muted-foreground">{admin.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        La abuuray: {new Date(admin.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge style={{ backgroundColor: "#1b7f3d" }}>Maamule</Badge>
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(admin)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Wax Ka Badel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 bg-transparent"
                      onClick={() => handleDeleteAdmin(admin)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add Admin Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ku Dar Maamule Cusub</DialogTitle>
            <DialogDescription>Abuur maamule cusub oo gelitaan dugsiga</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                <Users className="h-4 w-4 inline mr-2" />
                Magaca Buuxa
              </Label>
              <Input
                id="name"
                placeholder="Geli magaca buuxa"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">
                <Mail className="h-4 w-4 inline mr-2" />
                Cinwaanka Email-ka
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                <Key className="h-4 w-4 inline mr-2" />
                Erayga Sirta ah
              </Label>
              <Input
                id="password"
                type="text"
                placeholder="Abuur eray sir ah oo adag"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Ka Noqo
            </Button>
            <Button
              onClick={handleAddAdmin}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
              className="hover:opacity-90"
            >
              Ku Dar Maamule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Admin Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Wax Ka Badel Maamulaha</DialogTitle>
            <DialogDescription>Cusboonaysii macluumaadka maamulaha</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                <Users className="h-4 w-4 inline mr-2" />
                Magaca Buuxa
              </Label>
              <Input
                id="edit-name"
                placeholder="Geli magaca buuxa"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">
                <Mail className="h-4 w-4 inline mr-2" />
                Cinwaanka Email-ka
              </Label>
              <Input
                id="edit-email"
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">
                <Key className="h-4 w-4 inline mr-2" />
                Erayga Sirta ah Cusub (ka tag meel banaan si aad u ilaaliso kan hadda)
              </Label>
              <Input
                id="edit-password"
                type="text"
                placeholder="Geli eray sir ah cusub ama ka tag meel banaan"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Ka Noqo
            </Button>
            <Button
              onClick={handleEditAdmin}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
              className="hover:opacity-90"
            >
              Kaydi Isbedelka
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
