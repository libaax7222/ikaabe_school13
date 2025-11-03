"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Bus, Plus } from "lucide-react"
import type { TransportRoute, TransportAssignment } from "@/lib/types"
import { mockStudents } from "@/lib/mock-data"

export default function TransportPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [routes, setRoutes] = useState<TransportRoute[]>([])
  const [assignments, setAssignments] = useState<TransportAssignment[]>([])
  const [isAddRouteDialogOpen, setIsAddRouteDialogOpen] = useState(false)
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState<TransportRoute | null>(null)

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login")
      } else if (user.role !== "school_admin") {
        router.push("/")
      }
    }
  }, [user, router, isLoading])

  useEffect(() => {
    if (user?.schoolId) {
      const storedRoutes = localStorage.getItem(`ikaabe_transport_routes_${user.schoolId}`)
      const storedAssignments = localStorage.getItem(`ikaabe_transport_assignments_${user.schoolId}`)
      if (storedRoutes) setRoutes(JSON.parse(storedRoutes))
      if (storedAssignments) setAssignments(JSON.parse(storedAssignments))
    }
  }, [user])

  if (isLoading || !user) return null

  const students = mockStudents.filter((s) => s.schoolId === user.schoolId)

  const handleAddRoute = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const pickupPoints = (formData.get("pickupPoints") as string).split(",").map((p) => p.trim())
    const dropoffPoints = (formData.get("dropoffPoints") as string).split(",").map((p) => p.trim())

    const newRoute: TransportRoute = {
      id: Date.now().toString(),
      schoolId: user.schoolId!,
      routeName: formData.get("routeName") as string,
      routeNumber: formData.get("routeNumber") as string,
      driverName: formData.get("driverName") as string,
      driverPhone: formData.get("driverPhone") as string,
      vehicleNumber: formData.get("vehicleNumber") as string,
      vehicleCapacity: Number.parseInt(formData.get("vehicleCapacity") as string),
      monthlyFee: Number.parseFloat(formData.get("monthlyFee") as string),
      pickupPoints,
      dropoffPoints,
      schedule: formData.get("schedule") as string,
      status: "active",
      createdAt: new Date().toISOString(),
    }

    const updatedRoutes = [...routes, newRoute]
    setRoutes(updatedRoutes)
    localStorage.setItem(`ikaabe_transport_routes_${user.schoolId}`, JSON.stringify(updatedRoutes))
    setIsAddRouteDialogOpen(false)
  }

  const handleAssignStudent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedRoute) return

    const formData = new FormData(e.currentTarget)

    const newAssignment: TransportAssignment = {
      id: Date.now().toString(),
      schoolId: user.schoolId!,
      studentId: formData.get("studentId") as string,
      routeId: selectedRoute.id,
      pickupPoint: formData.get("pickupPoint") as string,
      dropoffPoint: formData.get("dropoffPoint") as string,
      startDate: formData.get("startDate") as string,
      status: "active",
      monthlyFee: selectedRoute.monthlyFee,
      createdAt: new Date().toISOString(),
    }

    const updatedAssignments = [...assignments, newAssignment]
    setAssignments(updatedAssignments)
    localStorage.setItem(`ikaabe_transport_assignments_${user.schoolId}`, JSON.stringify(updatedAssignments))
    setIsAssignDialogOpen(false)
    setSelectedRoute(null)
  }

  const getRouteStudentCount = (routeId: string) => {
    return assignments.filter((a) => a.routeId === routeId && a.status === "active").length
  }

  const totalRoutes = routes.filter((r) => r.status === "active").length
  const totalStudentsOnTransport = assignments.filter((a) => a.status === "active").length

  return (
    <div className="space-y-6 mt-8">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalRoutes")}</CardTitle>
            <Bus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRoutes}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>{t("totalStudentsOnTransport")}</CardTitle>
                <CardDescription>{t("totalStudentsOnTransportDescription")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudentsOnTransport}</div>
          </CardContent>
        </Card>
      </div>

      {/* Routes List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>{t("transportManagement")}</CardTitle>
              <CardDescription>{t("manageTransportRoutesAssignments")}</CardDescription>
            </div>
            <Dialog open={isAddRouteDialogOpen} onOpenChange={setIsAddRouteDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("addRoute")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{t("addRoute")}</DialogTitle>
                  <DialogDescription>{t("addNewTransportRoute")}</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddRoute} className="space-y-4">
                  <div>
                    <Label htmlFor="routeName">{t("routeName")}</Label>
                    <Input type="text" name="routeName" required />
                  </div>
                  <div>
                    <Label htmlFor="routeNumber">{t("routeNumber")}</Label>
                    <Input type="text" name="routeNumber" required />
                  </div>
                  <div>
                    <Label htmlFor="driverName">{t("driverName")}</Label>
                    <Input type="text" name="driverName" required />
                  </div>
                  <div>
                    <Label htmlFor="driverPhone">{t("driverPhone")}</Label>
                    <Input type="tel" name="driverPhone" required />
                  </div>
                  <div>
                    <Label htmlFor="vehicleNumber">{t("vehicleNumber")}</Label>
                    <Input type="text" name="vehicleNumber" required />
                  </div>
                  <div>
                    <Label htmlFor="vehicleCapacity">{t("vehicleCapacity")}</Label>
                    <Input type="number" name="vehicleCapacity" required />
                  </div>
                  <div>
                    <Label htmlFor="monthlyFee">{t("monthlyFee")}</Label>
                    <Input type="number" name="monthlyFee" step="0.01" required />
                  </div>
                  <div>
                    <Label htmlFor="pickupPoints">{t("pickupPoints")} (comma separated)</Label>
                    <Input type="text" name="pickupPoints" placeholder="Location 1, Location 2" required />
                  </div>
                  <div>
                    <Label htmlFor="dropoffPoints">{t("dropoffPoints")} (comma separated)</Label>
                    <Input type="text" name="dropoffPoints" placeholder="Location 1, Location 2" required />
                  </div>
                  <div>
                    <Label htmlFor="schedule">{t("schedule")}</Label>
                    <Input type="text" name="schedule" placeholder="7:00 AM - 8:00 AM" required />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddRouteDialogOpen(false)}>
                      {t("cancel")}
                    </Button>
                    <Button type="submit">{t("save")}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {routes.map((route) => {
              const studentCount = getRouteStudentCount(route.id)
              const routeAssignments = assignments.filter((a) => a.routeId === route.id && a.status === "active")

              return (
                <div key={route.id} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{route.routeName}</h3>
                      <p className="text-sm text-muted-foreground">Route #{route.routeNumber}</p>
                    </div>
                    <Badge variant={route.status === "active" ? "default" : "secondary"}>
                      {t(route.status as any)}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-muted-foreground">{t("driverName")}:</span>
                      <span className="font-medium ml-2">{route.driverName}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("vehicleNumber")}:</span>
                      <span className="font-medium ml-2">{route.vehicleNumber}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("vehicleCapacity")}:</span>
                      <span className="font-medium ml-2">{route.vehicleCapacity}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("assignedStudents")}:</span>
                      <span className="font-medium ml-2">{studentCount}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("monthlyFee")}:</span>
                      <span className="font-medium ml-2">${route.monthlyFee.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("schedule")}:</span>
                      <span className="font-medium ml-2">{route.schedule}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedRoute(route)
                        setIsAssignDialogOpen(true)
                      }}
                    >
                      {t("assignStudent")}
                    </Button>
                  </div>
                </div>
              )
            })}
            {routes.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">{t("noTransportRoutesAvailable")}</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assign Student Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("assignStudent")}</DialogTitle>
            <DialogDescription>{t("assignStudentToRoute")}</DialogDescription>
          </DialogHeader>
          {selectedRoute && (
            <form onSubmit={handleAssignStudent} className="space-y-4">
              <div>
                <Label htmlFor="studentId">{t("students")}</Label>
                <Select name="studentId" required>
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectStudent")} />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="pickupPoint">{t("pickupPoint")}</Label>
                <Select name="pickupPoint" required>
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectPickupPoint")} />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedRoute.pickupPoints.map((point, index) => (
                      <SelectItem key={index} value={point}>
                        {point}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dropoffPoint">{t("dropoffPoint")}</Label>
                <Select name="dropoffPoint" required>
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectDropoffPoint")} />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedRoute.dropoffPoints.map((point, index) => (
                      <SelectItem key={index} value={point}>
                        {point}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="startDate">{t("startDate")}</Label>
                <Input type="date" name="startDate" required />
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">{t("monthlyFee")}</p>
                <p className="text-lg font-bold">${selectedRoute.monthlyFee.toFixed(2)}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                  {t("cancel")}
                </Button>
                <Button type="submit">{t("save")}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
