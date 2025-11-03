"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  GraduationCap,
  Users,
  BookOpen,
  TrendingUp,
  UserPlus,
  ClipboardCheck,
  Award,
  Upload,
  AlertCircle,
  MessageCircle,
  ShoppingCart,
} from "lucide-react"
import type { PaymentReminder } from "@/lib/types"

export default function SchoolAdminDashboard() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()

  const [students, setStudents] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [fees, setFees] = useState<any[]>([])
  const [inventory, setInventory] = useState<any[]>([])
  const [transport, setTransport] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [school, setSchool] = useState<any>(null)
  const [paymentReminder, setPaymentReminder] = useState<PaymentReminder | null>(null)
  const [smsBalance, setSmsBalance] = useState(0)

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
    if (user && user.role === "school_admin") {
      const loadedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${user.schoolId}`) || "[]")
      const loadedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${user.schoolId}`) || "[]")
      const loadedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${user.schoolId}`) || "[]")
      const loadedFees = JSON.parse(localStorage.getItem("ikaabe_fees") || "[]")
      const loadedInventory = JSON.parse(localStorage.getItem("ikaabe_inventory") || "[]")
      const loadedTransport = JSON.parse(localStorage.getItem("ikaabe_transport") || "[]")
      const loadedAttendance = JSON.parse(localStorage.getItem("ikaabe_attendance") || "[]")

      console.log("[v0] School Admin Dashboard - User schoolId:", user.schoolId)
      console.log("[v0] School Admin Dashboard - Total students in localStorage:", loadedStudents.length)
      console.log("[v0] School Admin Dashboard - Total teachers in localStorage:", loadedTeachers.length)
      console.log("[v0] School Admin Dashboard - Total classes in localStorage:", loadedClasses.length)

      setStudents(loadedStudents)
      setTeachers(loadedTeachers)
      setClasses(loadedClasses)

      console.log("[v0] School Admin Dashboard - Students loaded:", loadedStudents.length)
      console.log("[v0] School Admin Dashboard - Teachers loaded:", loadedTeachers.length)
      console.log("[v0] School Admin Dashboard - Classes loaded:", loadedClasses.length)

      setFees(loadedFees.filter((f: any) => f.schoolId === user.schoolId))
      setInventory(loadedInventory.filter((i: any) => i.schoolId === user.schoolId))
      setTransport(loadedTransport.filter((t: any) => t.schoolId === user.schoolId))
      setAttendance(loadedAttendance)

      const storedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
      const userSchool = storedSchools.find((s: any) => s.id === user.schoolId)
      setSchool(userSchool)

      const smsBalances = JSON.parse(localStorage.getItem("ikaabe_sms_balances") || "{}")
      const currentBalance = smsBalances[user.schoolId] || 0
      setSmsBalance(currentBalance)

      setDataLoading(false)

      generateMonthlyRemindersForAllSchools()

      loadPaymentReminderForSchool()
    }
  }, [user])

  useEffect(() => {
    if (user && user.role === "school_admin") {
      const interval = setInterval(
        () => {
          loadPaymentReminderForSchool()
        },
        10 * 60 * 1000,
      ) // 10 minutes

      return () => clearInterval(interval)
    }
  }, [user])

  const generateMonthlyRemindersForAllSchools = () => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    const currentDay = now.getDate()

    const lastGenerationDate = localStorage.getItem("ikaabe_last_reminder_generation")
    if (lastGenerationDate === currentMonth) {
      return
    }

    if (currentDay !== 1 && lastGenerationDate) {
      return
    }

    console.log("[v0] School admin triggering payment reminders generation for all schools")

    const allSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
    const dueDate = new Date(now.getFullYear(), now.getMonth(), 5).toISOString().split("T")[0]

    const savedTemplate = localStorage.getItem("ikaabe_payment_reminder_template")
    const defaultMessage =
      "Maamule waxaan rajeynayaa in aad wanagsan tahay adiga iyo ardeydaada iyo macalimiintaada. Maamule waxaa la gaaray waqtigii lacagta aad bixin lahayd, fadlan lacagta ku bixi ilaa 5 bisha. Mahadsanid."
    const message = savedTemplate || defaultMessage

    const activeSchools = allSchools.filter((s: any) => s.status === "active")
    let newRemindersCount = 0

    activeSchools.forEach((school: any) => {
      const existingReminder = reminders.find((r) => r.schoolId === school.id && r.month === currentMonth)

      if (!existingReminder) {
        const newReminder: PaymentReminder = {
          id: `reminder_${school.id}_${Date.now()}`,
          schoolId: school.id,
          message: message,
          createdDate: now.toISOString().split("T")[0],
          dueDate,
          status: "pending",
          isVisible: true,
          month: currentMonth,
          createdBy: "system",
        }

        reminders.push(newReminder)
        newRemindersCount++
      }
    })

    if (newRemindersCount > 0) {
      localStorage.setItem("ikaabe_payment_reminders", JSON.stringify(reminders))
      localStorage.setItem("ikaabe_last_reminder_generation", currentMonth)
      console.log("[v0] Generated", newRemindersCount, "new payment reminders for all schools")
    }
  }

  const loadPaymentReminderForSchool = () => {
    if (!user?.schoolId) return

    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`

    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")

    const reminder = reminders.find(
      (r) => r.schoolId === user.schoolId && r.month === currentMonth && r.status === "pending",
    )

    if (reminder) {
      setPaymentReminder(reminder)
      console.log("[v0] Loaded payment reminder for school:", user.schoolId)
    } else {
      setPaymentReminder(null)
    }
  }

  if (isLoading || dataLoading) {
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

  const activeStudents = students.filter((s) => s.status === "active").length
  const activeTeachers = teachers.filter((t) => t.status === "active").length

  const today = new Date().toISOString().split("T")[0]
  const todayAttendance = attendance.filter((a) => a.date === today)
  const presentCount = todayAttendance.filter((a) => a.status === "present").length
  const attendanceRate = todayAttendance.length > 0 ? ((presentCount / todayAttendance.length) * 100).toFixed(1) : "0.0"

  const totalRevenue = fees.reduce((sum, fee) => sum + (fee.amountPaid || 0), 0)
  const monthlyRevenue = fees
    .filter((f) => {
      const feeDate = new Date(f.dueDate)
      const now = new Date()
      return feeDate.getMonth() === now.getMonth() && feeDate.getFullYear() === now.getFullYear()
    })
    .reduce((sum, fee) => sum + (fee.amountPaid || 0), 0)

  const recentStudents = students
    .sort((a, b) => new Date(b.enrollmentDate || 0).getTime() - new Date(a.enrollmentDate || 0).getTime())
    .slice(0, 5)

  return (
    <>
      {paymentReminder && (
        <Alert className="bg-red-600 border-red-700 text-white mb-6 shadow-lg animate-pulse">
          <AlertCircle className="h-5 w-5 text-white" />
          <AlertDescription className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="font-bold text-xl mb-3">{t("paymentDue")}</p>
              <p className="text-white text-base leading-relaxed">{paymentReminder.message}</p>
              <p className="text-sm text-white/90 mt-3 font-medium">
                {t("dueDate")}: {paymentReminder.dueDate}
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {smsBalance < 20 && (
        <Alert className="bg-orange-600 border-orange-700 text-white mb-6 shadow-lg">
          <MessageCircle className="h-5 w-5 text-white" />
          <AlertDescription className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="font-bold text-lg mb-2">SMS Balance Low</p>
              <p className="text-white text-sm">
                You have {smsBalance} SMS credits remaining. Request more credits to continue sending messages to
                parents and teachers.
              </p>
            </div>
            <Button
              onClick={() => router.push("/school-admin/sms")}
              className="bg-white text-orange-600 hover:bg-orange-50"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Request SMS
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-6 p-6">
        <div className="bg-gradient-to-r from-green-600 via-green-700 to-green-800 rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h1>
          <p className="text-green-100">Here's what's happening with your school today</p>
        </div>

        {school && !school.logo && (
          <Card className="border-2 border-dashed border-primary/50 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="h-7 w-7 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">
                    Soo geli Logo-ga Dugsigaaga (Upload Your School Logo)
                  </h3>
                  <p className="text-sm text-gray-600">
                    Logo-ga dugsigaaga wuxuu ka muuqan doonaa dhammaan bogagga systemka. Tag Settings si aad u soo
                    geliso. (Your school logo will appear on all system pages. Go to Settings to upload it.)
                  </p>
                </div>
                <Button
                  onClick={() => router.push("/school-admin/settings")}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Soo Geli Logo (Upload Logo)
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card
            className="cursor-pointer hover-lift border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 overflow-hidden group"
            onClick={() => router.push("/school-admin/students")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <UserPlus className="h-8 w-8 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg">Add Student</p>
              <p className="text-sm text-gray-600 mt-1">Enroll new student</p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-lift border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100 overflow-hidden group"
            onClick={() => router.push("/school-admin/teachers")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Users className="h-8 w-8 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg">Add Teacher</p>
              <p className="text-sm text-gray-600 mt-1">Register new teacher</p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-lift border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 overflow-hidden group"
            onClick={() => router.push("/school-admin/classes")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg">Add Class</p>
              <p className="text-sm text-gray-600 mt-1">Create new class</p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-lift border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100 overflow-hidden group"
            onClick={() => router.push("/school-admin/attendance")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <ClipboardCheck className="h-8 w-8 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg">Take Attendance</p>
              <p className="text-sm text-gray-600 mt-1">Mark today's attendance</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-2 border-dashed border-green-500/50 bg-gradient-to-br from-green-50 to-orange-50 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center shadow-lg">
                <MessageCircle className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900 mb-1">SMS Balance</h3>
                <p className="text-3xl font-bold text-green-600 mb-1">{smsBalance} Credits</p>
                <p className="text-sm text-gray-600">
                  {smsBalance < 20 ? "Low balance - Request more credits" : "Send messages to parents and teachers"}
                </p>
              </div>
              <Button
                onClick={() => router.push("/school-admin/sms")}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                {smsBalance < 20 ? "Buy SMS" : "Manage SMS"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-2xl font-bold mb-4 text-gray-900">Overview</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
              <div className="h-1 bg-gradient-to-r from-green-600 to-green-700"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center">
                    <GraduationCap className="h-7 w-7 text-green-600" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Students</p>
                <p className="text-4xl font-bold text-gray-900 mb-2">{students.length}</p>
                <p className="text-xs text-green-600 font-medium">{activeStudents} active students</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-orange-600"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-orange-100 flex items-center justify-center">
                    <Users className="h-7 w-7 text-orange-600" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Teachers</p>
                <p className="text-4xl font-bold text-gray-900 mb-2">{teachers.length}</p>
                <p className="text-xs text-green-600 font-medium">{activeTeachers} active teachers</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
              <div className="h-1 bg-gradient-to-r from-green-600 to-green-700"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center">
                    <BookOpen className="h-7 w-7 text-green-600" />
                  </div>
                  <Award className="h-5 w-5 text-orange-500" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Classes</p>
                <p className="text-4xl font-bold text-gray-900 mb-2">{classes.length}</p>
                <p className="text-xs text-gray-600 font-medium">Active classes</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-orange-600"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-orange-100 flex items-center justify-center">
                    <TrendingUp className="h-7 w-7 text-orange-600" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Attendance Rate</p>
                <p className="text-4xl font-bold text-gray-900 mb-2">{attendanceRate}%</p>
                <p className="text-xs text-green-600 font-medium">Today's attendance</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-xl font-bold">Recent Students</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Latest student enrollments</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full bg-transparent"
                onClick={() => router.push("/school-admin/students")}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent>
              {recentStudents.length > 0 ? (
                <div className="space-y-3">
                  {recentStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <GraduationCap className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-gray-600">
                          {classes.find((c) => c.id === student.classId)?.name || "No class"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-sm text-muted-foreground">No students enrolled yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Click "Add Student" to get started</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-xl font-bold">Classes Overview</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Active classes and their details</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full bg-transparent"
                onClick={() => router.push("/school-admin/classes")}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent>
              {classes.length > 0 ? (
                <div className="space-y-3">
                  {classes.slice(0, 5).map((classItem) => {
                    const classStudents = students.filter((s) => s.classId === classItem.id)
                    const teacher = teachers.find((t) => t.id === classItem.teacherId)
                    return (
                      <div
                        key={classItem.id}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                          <BookOpen className="h-7 w-7 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{classItem.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {teacher?.name || "No teacher"} • {classStudents.length} students
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-gray-600">Grade {classItem.grade}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-sm text-muted-foreground">No classes created yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Click "Add Class" to create your first class</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
