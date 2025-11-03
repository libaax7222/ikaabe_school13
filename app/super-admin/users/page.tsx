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
import { Users, Plus, Edit, Trash2, Shield, Mail, Key } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SuperAdminUser {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
  createdBy: string
}

export default function SuperAdminUsersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [superAdmins, setSuperAdmins] = useState<SuperAdminUser[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedAdmin, setSelectedAdmin] = useState<SuperAdminUser | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  })

  useEffect(() => {
    loadSuperAdmins()
  }, [])

  const loadSuperAdmins = () => {
    const admins = JSON.parse(localStorage.getItem("ikaabe_super_admins") || "[]")
    setSuperAdmins(admins)
  }

  const handleAddAdmin = () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    const newAdmin: SuperAdminUser = {
      id: `super_admin_${Date.now()}`,
      name: formData.name,
      email: formData.email,
      password: formData.password,
      createdAt: new Date().toISOString(),
      createdBy: user?.id || "system",
    }

    const admins = [...superAdmins, newAdmin]
    localStorage.setItem("ikaabe_super_admins", JSON.stringify(admins))
    setSuperAdmins(admins)

    toast({
      title: "Guul!",
      description: "Super admin cusub ayaa lagu daray",
    })

    setShowAddDialog(false)
    setFormData({ name: "", email: "", password: "" })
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
    }

    const admins = superAdmins.map((a) => (a.id === selectedAdmin.id ? updatedAdmin : a))
    localStorage.setItem("ikaabe_super_admins", JSON.stringify(admins))
    setSuperAdmins(admins)

    toast({
      title: "Guul!",
      description: "Macluumaadka super admin waa la cusbooneysiiyay",
    })

    setShowEditDialog(false)
    setSelectedAdmin(null)
    setFormData({ name: "", email: "", password: "" })
  }

  const handleDeleteAdmin = (admin: SuperAdminUser) => {
    if (!confirm(`Ma hubtaa inaad tirtirto ${admin.name}?`)) return

    const admins = superAdmins.filter((a) => a.id !== admin.id)
    localStorage.setItem("ikaabe_super_admins", JSON.stringify(admins))
    setSuperAdmins(admins)

    toast({
      title: "Guul!",
      description: "Super admin waa la tirtiray",
    })
  }

  const openEditDialog = (admin: SuperAdminUser) => {
    setSelectedAdmin(admin)
    setFormData({
      name: admin.name,
      email: admin.email,
      password: "",
    })
    setShowEditDialog(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage super admin users and their access</p>
        </div>
        <Button
          onClick={() => setShowAddDialog(true)}
          style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
          className="hover:opacity-90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Super Admin
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Super Admin Users
          </CardTitle>
          <CardDescription>All users with super admin access to the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {superAdmins.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No super admin users yet. Add one to get started.
              </div>
            ) : (
              superAdmins.map((admin) => (
                <div
                  key={admin.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="h-12 w-12 rounded-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #1b7f3d, #f39c12)" }}
                    >
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{admin.name}</h3>
                      <p className="text-sm text-muted-foreground">{admin.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Created: {new Date(admin.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge style={{ backgroundColor: "#1b7f3d" }}>Super Admin</Badge>
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(admin)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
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
            <DialogTitle>Add Super Admin User</DialogTitle>
            <DialogDescription>Create a new super admin user with full system access</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                <Users className="h-4 w-4 inline mr-2" />
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">
                <Mail className="h-4 w-4 inline mr-2" />
                Email Address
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
                Password
              </Label>
              <Input
                id="password"
                type="text"
                placeholder="Create a secure password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddAdmin}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
              className="hover:opacity-90"
            >
              Add Super Admin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Admin Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Super Admin User</DialogTitle>
            <DialogDescription>Update super admin user information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                <Users className="h-4 w-4 inline mr-2" />
                Full Name
              </Label>
              <Input
                id="edit-name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">
                <Mail className="h-4 w-4 inline mr-2" />
                Email Address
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
                New Password (leave empty to keep current)
              </Label>
              <Input
                id="edit-password"
                type="text"
                placeholder="Enter new password or leave empty"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEditAdmin}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
              className="hover:opacity-90"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
