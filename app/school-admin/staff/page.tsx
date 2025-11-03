"use client"

import { useAuth } from "@/lib/auth-context"
import { useState, useEffect } from "react"
import type { Staff } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, User, Mail, Phone, Briefcase, ArrowLeft } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"

export default function StaffPage() {
  const { user, t } = useAuth()
  const [staff, setStaff] = useState<Staff[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    department: "",
    salary: "",
    address: "",
    emergencyContact: "",
    emergencyPhone: "",
    notes: "",
  })

  // Load staff from localStorage
  useEffect(() => {
    if (user?.schoolId) {
      const savedStaff = localStorage.getItem(`ikaabe_staff_${user.schoolId}`)
      if (savedStaff) {
        setStaff(JSON.parse(savedStaff))
      }
    }
  }, [user])

  // Filter staff by search query
  const filteredStaff = staff.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddStaff = () => {
    console.log("[v0] Add Staff clicked")
    console.log("[v0] Form data:", formData)

    const errors: string[] = []

    if (!user?.schoolId) {
      errors.push("User not logged in")
      console.log("[v0] Error: No schoolId")
    }
    if (!formData.name.trim()) {
      errors.push(t("name") + " is required")
      console.log("[v0] Error: Name is empty")
    }
    if (!formData.position.trim()) {
      errors.push(t("position") + " is required")
      console.log("[v0] Error: Position is empty")
    }
    if (!formData.department.trim()) {
      errors.push(t("department") + " is required")
      console.log("[v0] Error: Department is empty")
    }

    if (errors.length > 0) {
      setValidationErrors(errors)
      console.log("[v0] Validation failed:", errors)
      alert(errors.join("\n"))
      return
    }

    console.log("[v0] Validation passed, creating staff...")

    const newStaff: Staff = {
      id: `staff-${Date.now()}`,
      schoolId: user.schoolId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      position: formData.position,
      department: formData.department,
      salary: Number.parseFloat(formData.salary) || 0,
      hireDate: new Date().toISOString().split("T")[0],
      status: "active",
      address: formData.address,
      emergencyContact: formData.emergencyContact,
      emergencyPhone: formData.emergencyPhone,
      notes: formData.notes,
      createdAt: new Date().toISOString(),
    }

    const updatedStaff = [...staff, newStaff]
    setStaff(updatedStaff)
    localStorage.setItem(`ikaabe_staff_${user.schoolId}`, JSON.stringify(updatedStaff))

    console.log("[v0] Staff added successfully:", newStaff)

    // Reset form
    setFormData({
      name: "",
      email: "",
      phone: "",
      position: "",
      department: "",
      salary: "",
      address: "",
      emergencyContact: "",
      emergencyPhone: "",
      notes: "",
    })
    setValidationErrors([])
    setIsAddDialogOpen(false)
  }

  const handleEditStaff = () => {
    if (!user?.schoolId || !selectedStaff) return

    const updatedStaff = staff.map((s) =>
      s.id === selectedStaff.id
        ? {
            ...s,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            position: formData.position,
            department: formData.department,
            salary: Number.parseFloat(formData.salary) || 0,
            address: formData.address,
            emergencyContact: formData.emergencyContact,
            emergencyPhone: formData.emergencyPhone,
            notes: formData.notes,
          }
        : s,
    )

    setStaff(updatedStaff)
    localStorage.setItem(`ikaabe_staff_${user.schoolId}`, JSON.stringify(updatedStaff))
    setIsEditDialogOpen(false)
    setSelectedStaff(null)
  }

  const handleDeleteStaff = (staffId: string) => {
    if (!user?.schoolId) return
    if (!confirm(t("confirmRemove"))) return

    const updatedStaff = staff.filter((s) => s.id !== staffId)
    setStaff(updatedStaff)
    localStorage.setItem(`ikaabe_staff_${user.schoolId}`, JSON.stringify(updatedStaff))
  }

  const openEditDialog = (staffMember: Staff) => {
    setSelectedStaff(staffMember)
    setFormData({
      name: staffMember.name,
      email: staffMember.email,
      phone: staffMember.phone,
      position: staffMember.position,
      department: staffMember.department,
      salary: staffMember.salary.toString(),
      address: staffMember.address || "",
      emergencyContact: staffMember.emergencyContact || "",
      emergencyPhone: staffMember.emergencyPhone || "",
      notes: staffMember.notes || "",
    })
    setIsEditDialogOpen(true)
  }

  const activeStaff = staff.filter((s) => s.status === "active")
  const inactiveStaff = staff.filter((s) => s.status === "inactive")

  return (
    <div className="p-6 space-y-6">
      <Link href="/school-admin">
        <Button variant="ghost" size="sm" className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToDashboard")}
        </Button>
      </Link>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t("staffManagement")}</h1>
          <p className="text-muted-foreground">{t("staffDetails")}</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t("addStaff")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("addStaff")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {validationErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm font-semibold text-red-800 mb-1">Please fix the following errors:</p>
                  <ul className="list-disc list-inside text-sm text-red-700">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>
                    {t("name")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t("name")}
                    className={validationErrors.some((e) => e.includes(t("name"))) ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <Label>{t("email")}</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t("email")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("phone")}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={t("phone")}
                  />
                </div>
                <div>
                  <Label>
                    {t("position")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g., Accountant, Librarian"
                    className={validationErrors.some((e) => e.includes(t("position"))) ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>
                    {t("department")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., Administration, Finance"
                    className={validationErrors.some((e) => e.includes(t("department"))) ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <Label>{t("salary")}</Label>
                  <Input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <Label>{t("address")}</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder={t("address")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("emergencyContact")}</Label>
                  <Input
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    placeholder={t("emergencyContact")}
                  />
                </div>
                <div>
                  <Label>{t("emergencyPhone")}</Label>
                  <Input
                    value={formData.emergencyPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                    placeholder={t("emergencyPhone")}
                  />
                </div>
              </div>

              <div>
                <Label>{t("notes")}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t("notes")}
                  rows={3}
                />
              </div>

              <Button onClick={handleAddStaff} className="w-full">
                {t("addStaff")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{t("totalStaff")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{staff.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("activeStaff")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{activeStaff.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("inactiveStaff")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-400">{inactiveStaff.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t("search")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Staff List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <User className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{t("noStaffAvailable")}</p>
            </CardContent>
          </Card>
        ) : (
          filteredStaff.map((staffMember) => (
            <Card key={staffMember.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{staffMember.name}</CardTitle>
                    <CardDescription>{staffMember.position}</CardDescription>
                  </div>
                  <Badge variant={staffMember.status === "active" ? "default" : "secondary"}>
                    {t(staffMember.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{staffMember.department}</span>
                </div>
                {staffMember.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{staffMember.email}</span>
                  </div>
                )}
                {staffMember.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{staffMember.phone}</span>
                  </div>
                )}
                <div className="text-sm">
                  <span className="font-semibold">{t("salary")}:</span> ${staffMember.salary.toLocaleString()}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(staffMember)} className="flex-1">
                    <Edit className="h-4 w-4 mr-1" />
                    {t("edit")}
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteStaff(staffMember.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("editStaff")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("name")} *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t("name")}
                />
              </div>
              <div>
                <Label>{t("email")}</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={t("email")}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("phone")}</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder={t("phone")}
                />
              </div>
              <div>
                <Label>{t("position")} *</Label>
                <Input
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="e.g., Accountant, Librarian"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("department")} *</Label>
                <Input
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="e.g., Administration, Finance"
                />
              </div>
              <div>
                <Label>{t("salary")}</Label>
                <Input
                  type="number"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <Label>{t("address")}</Label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder={t("address")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("emergencyContact")}</Label>
                <Input
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  placeholder={t("emergencyContact")}
                />
              </div>
              <div>
                <Label>{t("emergencyPhone")}</Label>
                <Input
                  value={formData.emergencyPhone}
                  onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                  placeholder={t("emergencyPhone")}
                />
              </div>
            </div>

            <div>
              <Label>{t("notes")}</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder={t("notes")}
                rows={3}
              />
            </div>

            <Button onClick={handleEditStaff} className="w-full">
              {t("save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
