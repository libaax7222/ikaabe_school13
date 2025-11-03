"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DollarSign, Search, TrendingUp, TrendingDown, Calendar, Users } from "lucide-react"
import type { StudentFee, Student, SchoolFeeSettings } from "@/lib/types"

export default function FeesPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [fees, setFees] = useState<StudentFee[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [feeSettings, setFeeSettings] = useState<SchoolFeeSettings | null>(null)
  const [monthlyFeeAmount, setMonthlyFeeAmount] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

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
      const storedStudents = localStorage.getItem(`ikaabe_students_${user.schoolId}`)
      if (storedStudents) {
        setStudents(JSON.parse(storedStudents))
      }
    }
  }, [user])

  useEffect(() => {
    if (user?.schoolId) {
      const storedFees = localStorage.getItem(`ikaabe_fees_${user.schoolId}`)
      if (storedFees) {
        setFees(JSON.parse(storedFees))
      }
    }
  }, [user])

  useEffect(() => {
    if (user?.schoolId) {
      const storedSettings = localStorage.getItem(`ikaabe_fee_settings_${user.schoolId}`)
      if (storedSettings) {
        const settings = JSON.parse(storedSettings)
        setFeeSettings(settings)
        setMonthlyFeeAmount(settings.monthlyFeeAmount.toString())
      } else {
        // Create default settings
        const defaultSettings: SchoolFeeSettings = {
          schoolId: user.schoolId,
          monthlyFeeAmount: 50, // Default $50/month
          autoGenerateMonthlyFees: true,
          updatedAt: new Date().toISOString(),
        }
        setFeeSettings(defaultSettings)
        setMonthlyFeeAmount("50")
        localStorage.setItem(`ikaabe_fee_settings_${user.schoolId}`, JSON.stringify(defaultSettings))
      }
    }
  }, [user])

  useEffect(() => {
    if (!user?.schoolId || !feeSettings || students.length === 0) return

    const checkAndGenerateMonthlyFees = () => {
      const currentMonth = new Date().toISOString().slice(0, 7) // "2025-01"
      const lastGenerated = feeSettings.lastGeneratedMonth

      console.log("[v0] Auto-check: Current month:", currentMonth)
      console.log("[v0] Auto-check: Last generated month:", lastGenerated)

      // Check if we need to generate fees for a new month
      if (!lastGenerated || lastGenerated < currentMonth) {
        console.log("[v0] Auto-generating fees for new month:", currentMonth)
        autoGenerateMonthlyFees()
      } else {
        console.log("[v0] Fees already generated for current month")
      }
    }

    // Check immediately on page load
    checkAndGenerateMonthlyFees()

    // Set up periodic check every hour (3600000ms)
    const intervalId = setInterval(checkAndGenerateMonthlyFees, 3600000)

    // Cleanup interval on unmount
    return () => clearInterval(intervalId)
  }, [user?.schoolId, feeSettings, students, fees])

  const autoGenerateMonthlyFees = () => {
    if (!user?.schoolId || !feeSettings) return

    const feePayingStudents = students.filter((s) => s.paysFees !== false)

    if (feePayingStudents.length === 0) {
      console.log("[v0] Auto-generate: No fee-paying students found")
      return
    }

    const month = new Date().toISOString().slice(0, 7)
    const newFees: StudentFee[] = []

    feePayingStudents.forEach((student) => {
      // Check if fee already exists for this month
      const existingFee = fees.find((f) => f.studentId === student.id && f.month === month && f.isMonthlyFee)

      if (!existingFee) {
        const newFee: StudentFee = {
          id: `${Date.now()}-${student.id}-${Math.random()}`,
          schoolId: user.schoolId!,
          studentId: student.id,
          feeType: "tuition",
          amount: feeSettings.monthlyFeeAmount,
          dueDate: `${month}-05`, // Due on 5th of month
          paidAmount: 0,
          status: "pending",
          term: month,
          month: month,
          isMonthlyFee: true,
          notes: "Auto-generated monthly fee",
          createdAt: new Date().toISOString(),
        }
        newFees.push(newFee)
      }
    })

    if (newFees.length > 0) {
      console.log("[v0] Auto-generate: Creating", newFees.length, "new fees for month", month)

      const updatedFees = [...fees, ...newFees]
      setFees(updatedFees)
      localStorage.setItem(`ikaabe_fees_${user.schoolId}`, JSON.stringify(updatedFees))

      // Update last generated month
      const updatedSettings = {
        ...feeSettings,
        lastGeneratedMonth: month,
        updatedAt: new Date().toISOString(),
      }
      setFeeSettings(updatedSettings)
      localStorage.setItem(`ikaabe_fee_settings_${user.schoolId}`, JSON.stringify(updatedSettings))

      console.log("[v0] Auto-generate: Successfully generated fees for", newFees.length, "students")
    } else {
      console.log("[v0] Auto-generate: No new fees needed (already exist)")
    }
  }

  if (isLoading || !user) return null

  const feePayingStudents = students.filter((s) => s.paysFees !== false)

  const getStudentFeeSummary = (studentId: string) => {
    const studentFees = fees.filter((f) => f.studentId === studentId && f.isMonthlyFee)
    const unpaidFees = studentFees.filter((f) => f.status !== "paid")
    const paidFees = studentFees.filter((f) => f.status === "paid")
    const totalOwed = unpaidFees.reduce((sum, f) => sum + (f.amount - f.paidAmount), 0)

    return {
      unpaidFees,
      paidFees,
      totalOwed,
      monthsOwed: unpaidFees.length,
      monthsPaid: paidFees.length,
    }
  }

  const currentMonth = new Date().toISOString().slice(0, 7) // "2024-01"
  const studentsWithFees = feePayingStudents.map((student) => {
    const summary = getStudentFeeSummary(student.id)
    const currentMonthFee = fees.find((f) => f.studentId === student.id && f.month === currentMonth && f.isMonthlyFee)
    const hasCurrentMonthPaid = currentMonthFee?.status === "paid"

    return {
      ...student,
      ...summary,
      hasCurrentMonthPaid,
      currentMonthFee,
    }
  })

  const paidStudents = studentsWithFees.filter((s) => s.hasCurrentMonthPaid)
  const unpaidStudents = studentsWithFees.filter((s) => !s.hasCurrentMonthPaid)

  const getParentName = (studentName: string): string => {
    const nameParts = studentName.trim().split(/\s+/)
    // Return everything after the first name (parent's full name)
    return nameParts.slice(1).join(" ") || studentName
  }

  const groupStudentsByFamily = (students: typeof studentsWithFees) => {
    const grouped = new Map<string, typeof studentsWithFees>()

    students.forEach((student) => {
      const parentName = getParentName(student.name)
      if (!grouped.has(parentName)) {
        grouped.set(parentName, [])
      }
      grouped.get(parentName)!.push(student)
    })

    // Sort by parent name and return as array
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([_, students]) => students)
  }

  const filteredPaidStudents = groupStudentsByFamily(
    paidStudents.filter((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase())),
  )
  const filteredUnpaidStudents = groupStudentsByFamily(
    unpaidStudents.filter((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const totalFees = fees.reduce((sum, fee) => sum + fee.amount, 0)
  const totalPaid = fees.reduce((sum, fee) => sum + fee.paidAmount, 0)
  const totalPending = totalFees - totalPaid

  const handleGenerateMonthlyFees = () => {
    console.log("[v0] Generate Monthly Fees clicked")
    console.log("[v0] Fee Settings:", feeSettings)
    console.log("[v0] Total Students:", students.length)
    console.log("[v0] Fee Paying Students:", feePayingStudents.length)

    setIsGenerating(true)

    if (students.length === 0) {
      alert(t("noStudentsRegistered"))
      setIsGenerating(false)
      return
    }

    if (feePayingStudents.length === 0) {
      alert(t("noFeePayingStudents"))
      setIsGenerating(false)
      return
    }

    if (!feeSettings) {
      console.log("[v0] No fee settings found")
      alert(t("pleaseSetMonthlyFee"))
      setIsGenerating(false)
      return
    }

    const month = new Date().toISOString().slice(0, 7)
    console.log("[v0] Current month:", month)

    const newFees: StudentFee[] = []

    feePayingStudents.forEach((student) => {
      // Check if fee already exists for this month
      const existingFee = fees.find((f) => f.studentId === student.id && f.month === month && f.isMonthlyFee)

      if (!existingFee) {
        const newFee: StudentFee = {
          id: `${Date.now()}-${student.id}`,
          schoolId: user.schoolId!,
          studentId: student.id,
          feeType: "tuition",
          amount: feeSettings.monthlyFeeAmount,
          dueDate: `${month}-05`, // Due on 5th of month
          paidAmount: 0,
          status: "pending",
          term: month,
          month: month,
          isMonthlyFee: true,
          notes: "Auto-generated monthly fee",
          createdAt: new Date().toISOString(),
        }
        newFees.push(newFee)
      }
    })

    console.log("[v0] New fees to generate:", newFees.length)

    if (newFees.length > 0) {
      const updatedFees = [...fees, ...newFees]
      setFees(updatedFees)
      localStorage.setItem(`ikaabe_fees_${user.schoolId}`, JSON.stringify(updatedFees))

      // Update last generated month
      const updatedSettings = {
        ...feeSettings,
        lastGeneratedMonth: month,
        updatedAt: new Date().toISOString(),
      }
      setFeeSettings(updatedSettings)
      localStorage.setItem(`ikaabe_fee_settings_${user.schoolId}`, JSON.stringify(updatedSettings))

      alert(`${t("success")}: ${newFees.length} ${t("monthlyFees")} ${t("created")} ${month}`)
    } else {
      const currentMonthUnpaid = feePayingStudents.filter((student) => {
        const studentFee = fees.find((f) => f.studentId === student.id && f.month === month && f.isMonthlyFee)
        return !studentFee || studentFee.status !== "paid"
      })

      if (currentMonthUnpaid.length === 0) {
        // All students have paid
        alert(t("allStudentsPaid"))
      } else {
        // Fees exist but some students haven't paid
        alert(`${t("monthlyFees")} ${month} ${t("alreadyGenerated")}. ${t("viewStudentList")}`)
      }
    }

    setIsGenerating(false)

    setTimeout(() => {
      const studentListElement = document.querySelector('[role="tablist"]')
      if (studentListElement) {
        studentListElement.scrollIntoView({ behavior: "smooth", block: "nearest" })
      }
    }, 100)
  }

  const handleMarkAsPaid = (studentId: string) => {
    const studentFees = fees.filter((f) => f.studentId === studentId && f.isMonthlyFee && f.status !== "paid")

    if (studentFees.length === 0) return

    const updatedFees = fees.map((f) => {
      if (f.studentId === studentId && f.isMonthlyFee && f.status !== "paid") {
        return {
          ...f,
          paidAmount: f.amount,
          paidDate: new Date().toISOString(),
          status: "paid" as const,
        }
      }
      return f
    })

    setFees(updatedFees)
    localStorage.setItem(`ikaabe_fees_${user.schoolId}`, JSON.stringify(updatedFees))
  }

  const handleSaveSettings = () => {
    if (!feeSettings || !monthlyFeeAmount) return

    const updatedSettings: SchoolFeeSettings = {
      ...feeSettings,
      monthlyFeeAmount: Number.parseFloat(monthlyFeeAmount),
      updatedAt: new Date().toISOString(),
    }

    setFeeSettings(updatedSettings)
    localStorage.setItem(`ikaabe_fee_settings_${user.schoolId}`, JSON.stringify(updatedSettings))
    setIsSettingsDialogOpen(false)
    alert("Monthly fee settings saved successfully")
  }

  return (
    <div className="space-y-6 mt-8">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalFees")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalFees.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalPaid")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${totalPaid.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalPending")}</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">${totalPending.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("unpaidStudents")}</CardTitle>
            <Users className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{unpaidStudents.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Fee Management */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>{t("monthlyFees")}</CardTitle>
              <CardDescription>
                {t("currentMonthlyFee")}: ${feeSettings?.monthlyFeeAmount.toFixed(2) || "0.00"}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsSettingsDialogOpen(true)}>
                {t("setMonthlyFee")}
              </Button>
              <Button onClick={handleGenerateMonthlyFees} disabled={isGenerating}>
                <Calendar className="h-4 w-4 mr-2" />
                {isGenerating ? t("generating") : t("createMonthlyFees")}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Paid/Unpaid Students Tabs */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle>{t("studentFees")}</CardTitle>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("search")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="unpaid" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="unpaid">
                {t("unpaidStudents")} ({filteredUnpaidStudents.length})
              </TabsTrigger>
              <TabsTrigger value="paid">
                {t("paidStudents")} ({filteredPaidStudents.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="unpaid" className="space-y-3 mt-4">
              {filteredUnpaidStudents.map((student, index) => {
                const prevStudent = index > 0 ? filteredUnpaidStudents[index - 1] : null
                const currentParent = getParentName(student.name)
                const prevParent = prevStudent ? getParentName(prevStudent.name) : null
                const isNewFamily = currentParent !== prevParent

                return (
                  <div key={student.id}>
                    {isNewFamily && (
                      <div className="text-xs font-medium text-muted-foreground mb-2 mt-4 first:mt-0">
                        {t("familyGroup")}: {currentParent}
                      </div>
                    )}
                    <div className="p-4 border border-border rounded-lg flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{student.name}</h3>
                        <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                          <span>
                            {t("amount")}: ${feeSettings?.monthlyFeeAmount.toFixed(2) || "0.00"}
                          </span>
                          {student.monthsOwed > 1 && (
                            <span className="text-orange-600 font-medium">
                              {t("monthsOwed")}: {student.monthsOwed} (${student.totalOwed.toFixed(2)})
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="border-orange-500 text-orange-600 hover:bg-orange-50 bg-transparent"
                        onClick={() => handleMarkAsPaid(student.id)}
                        title={t("clickToMarkPaid")}
                      >
                        {t("pending")}
                      </Button>
                    </div>
                  </div>
                )
              })}
              {filteredUnpaidStudents.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">{t("noData")}</div>
              )}
            </TabsContent>

            <TabsContent value="paid" className="space-y-3 mt-4">
              {filteredPaidStudents.map((student, index) => {
                const prevStudent = index > 0 ? filteredPaidStudents[index - 1] : null
                const currentParent = getParentName(student.name)
                const prevParent = prevStudent ? getParentName(prevStudent.name) : null
                const isNewFamily = currentParent !== prevParent

                return (
                  <div key={student.id}>
                    {isNewFamily && (
                      <div className="text-xs font-medium text-muted-foreground mb-2 mt-4 first:mt-0">
                        {t("familyGroup")}: {currentParent}
                      </div>
                    )}
                    <div className="p-4 border border-border rounded-lg flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{student.name}</h3>
                        <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                          <span>
                            {t("amount")}: ${student.currentMonthFee?.amount.toFixed(2) || "0.00"}
                          </span>
                          <span>
                            {t("paidDate")}:{" "}
                            {student.currentMonthFee?.paidDate
                              ? new Date(student.currentMonthFee.paidDate).toLocaleDateString()
                              : "-"}
                          </span>
                        </div>
                      </div>
                      <Badge variant="default" className="bg-green-600">
                        {t("paid")}
                      </Badge>
                    </div>
                  </div>
                )
              })}
              {filteredPaidStudents.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">{t("noData")}</div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Settings Dialog */}
      <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("setMonthlyFee")}</DialogTitle>
            <DialogDescription>Set the default monthly fee for all students</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="monthlyFee">{t("monthlyFeeAmount")}</Label>
              <Input
                id="monthlyFee"
                type="number"
                step="0.01"
                value={monthlyFeeAmount}
                onChange={(e) => setMonthlyFeeAmount(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsSettingsDialogOpen(false)}>
                {t("cancel")}
              </Button>
              <Button onClick={handleSaveSettings}>{t("save")}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
