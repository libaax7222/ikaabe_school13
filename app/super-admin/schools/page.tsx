"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Building2, Search, Ban, CheckCircle, Eye, Calendar } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface School {
  id: string
  name: string
  nameSomali: string
  email: string
  phone: string
  address: string
  status: "active" | "suspended"
  subscriptionStatus: "active" | "expired" | "trial"
  subscriptionEndDate: string
  createdAt: string
  studentCount?: number
  teacherCount?: number
}

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadSchools()
  }, [])

  const loadSchools = () => {
    const pendingSchools = JSON.parse(localStorage.getItem("ikaabe_pending_schools") || "[]")
    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const allSchools = [...pendingSchools, ...activatedSchools]
    setSchools(allSchools)
  }

  const toggleSchoolStatus = (schoolId: string) => {
    const pendingSchools = JSON.parse(localStorage.getItem("ikaabe_pending_schools") || "[]")
    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")

    // Find the school in either pending or activated
    let updatedSchool: School | null = null
    let isPending = false

    const pendingIndex = pendingSchools.findIndex((s: School) => s.id === schoolId)
    const activatedIndex = activatedSchools.findIndex((s: School) => s.id === schoolId)

    if (pendingIndex !== -1) {
      isPending = true
      updatedSchool = pendingSchools[pendingIndex]
    } else if (activatedIndex !== -1) {
      updatedSchool = activatedSchools[activatedIndex]
    }

    if (!updatedSchool) return

    const newStatus = updatedSchool.status === "active" ? "suspended" : "active"
    updatedSchool = { ...updatedSchool, status: newStatus }

    // Update in the correct array
    if (isPending) {
      pendingSchools[pendingIndex] = updatedSchool
      localStorage.setItem("ikaabe_pending_schools", JSON.stringify(pendingSchools))
    } else {
      activatedSchools[activatedIndex] = updatedSchool
      localStorage.setItem("ikaabe_activated_schools", JSON.stringify(activatedSchools))
    }

    // Update state
    setSchools(schools.map((school) => (school.id === schoolId ? updatedSchool! : school)))

    toast({
      title: updatedSchool.status === "active" ? "Dugsi La Fasaxay" : "Dugsi La Xayiray",
      description:
        updatedSchool.status === "active"
          ? `${updatedSchool.name} hadda wuu shaqeynayaa`
          : `${updatedSchool.name} waa la xayiray oo ma geli karo systemka`,
    })
  }

  const viewSchoolDetails = (school: School) => {
    setSelectedSchool(school)
    setIsViewDialogOpen(true)
  }

  const filteredSchools = schools.filter(
    (school) =>
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.nameSomali.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const activeSchools = schools.filter((s) => s.status === "active").length
  const suspendedSchools = schools.filter((s) => s.status === "suspended").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: "#1B7F3D" }}>
          Dhammaan Dugsiyada
        </h1>
        <p className="text-muted-foreground">Maamul dugsiyada oo dhan</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wadarta Dugsiyada</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: "#1B7F3D" }}>
              {schools.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dugsiyada Shaqeynaya</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: "#1B7F3D" }}>
              {activeSchools}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dugsiyada La Xayiray</CardTitle>
            <Ban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{suspendedSchools}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Raadi Dugsi</CardTitle>
          <CardDescription>Raadi dugsiyada magaca, email-ka ama telefoonka</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Raadi dugsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Schools List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredSchools.map((school) => (
          <Card key={school.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{school.name}</CardTitle>
                  <CardDescription>{school.nameSomali}</CardDescription>
                </div>
                <Badge
                  variant={school.status === "active" ? "default" : "destructive"}
                  style={{
                    backgroundColor: school.status === "active" ? "#1B7F3D" : undefined,
                  }}
                >
                  {school.status === "active" ? "Shaqeynaya" : "La Xayiray"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium">{school.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Telefoon:</span>
                  <span className="font-medium">{school.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Cinwaan:</span>
                  <span className="font-medium">{school.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Subscription:</span>
                  <Badge
                    variant={school.subscriptionStatus === "active" ? "default" : "secondary"}
                    style={{
                      backgroundColor: school.subscriptionStatus === "active" ? "#F39C12" : undefined,
                    }}
                  >
                    {school.subscriptionStatus === "active" ? "Active" : "Expired"}
                  </Badge>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => viewSchoolDetails(school)}
                  style={{ borderColor: "#1B7F3D", color: "#1B7F3D" }}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Eeg
                </Button>
                <Button
                  variant={school.status === "active" ? "destructive" : "default"}
                  size="sm"
                  className="flex-1"
                  onClick={() => toggleSchoolStatus(school.id)}
                  style={
                    school.status === "suspended"
                      ? {
                          background: "linear-gradient(135deg, #1B7F3D 0%, #16a34a 100%)",
                        }
                      : undefined
                  }
                >
                  {school.status === "active" ? (
                    <>
                      <Ban className="h-4 w-4 mr-1" />
                      Xayir
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Fasax
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSchools.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              {searchQuery ? "Dugsi lama helin" : "Weli ma jiraan dugsiyada"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* View School Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle style={{ color: "#1B7F3D" }}>Faahfaahinta Dugsiga</DialogTitle>
            <DialogDescription>Macluumaadka buuxa ee dugsiga</DialogDescription>
          </DialogHeader>
          {selectedSchool && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Magaca (English)</Label>
                  <p className="font-medium">{selectedSchool.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Magaca (Somali)</Label>
                  <p className="font-medium">{selectedSchool.nameSomali}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedSchool.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Telefoon</Label>
                  <p className="font-medium">{selectedSchool.phone}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Cinwaan</Label>
                  <p className="font-medium">{selectedSchool.address}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Xaalad</Label>
                  <Badge
                    variant={selectedSchool.status === "active" ? "default" : "destructive"}
                    style={{
                      backgroundColor: selectedSchool.status === "active" ? "#1B7F3D" : undefined,
                    }}
                  >
                    {selectedSchool.status === "active" ? "Shaqeynaya" : "La Xayiray"}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Subscription</Label>
                  <Badge
                    variant={selectedSchool.subscriptionStatus === "active" ? "default" : "secondary"}
                    style={{
                      backgroundColor: selectedSchool.subscriptionStatus === "active" ? "#F39C12" : undefined,
                    }}
                  >
                    {selectedSchool.subscriptionStatus === "active" ? "Active" : "Expired"}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Subscription End Date</Label>
                  <p className="font-medium">{new Date(selectedSchool.subscriptionEndDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Taariikhda La Abuuray</Label>
                  <p className="font-medium">{new Date(selectedSchool.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
