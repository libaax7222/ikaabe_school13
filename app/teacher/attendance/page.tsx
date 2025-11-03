"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle, Save, LogIn, LogOut } from "lucide-react"
import type { Attendance, TeacherAttendance } from "@/lib/types"

export default function TeacherAttendancePage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [classes, setClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [teacherAttendance, setTeacherAttendance] = useState<TeacherAttendance | null>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user && user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router, isLoading])

  useEffect(() => {
    if (user?.id) {
      const schoolId = user.schoolId

      if (!schoolId) {
        console.error("[v0] No schoolId found in user object")
        return
      }

      const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${schoolId}`) || "[]")
      const teacherIdToUse = (user as any).teacherId || user.id
      const teacherRecord = storedTeachers.find((t: any) => t.id === teacherIdToUse)

      if (!teacherRecord) {
        console.error("[v0] Teacher record not found for ID:", teacherIdToUse)
        return
      }

      const storedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${schoolId}`) || "[]")
      const teacherClasses =
        teacherRecord && teacherRecord.classIds
          ? storedClasses.filter((c: any) => teacherRecord.classIds.includes(c.id))
          : []
      setClasses(teacherClasses)

      const storedTeacherAttendance = JSON.parse(localStorage.getItem(`ikaabe_teacher_attendance_${schoolId}`) || "[]")
      const todayAttendance = storedTeacherAttendance.find(
        (a: TeacherAttendance) => a.teacherId === teacherIdToUse && a.date === selectedDate,
      )
      setTeacherAttendance(todayAttendance || null)
    }
  }, [user, selectedDate])

  useEffect(() => {
    if (selectedClass && user?.id) {
      const schoolId = user.schoolId

      if (!schoolId) return

      const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${schoolId}`) || "[]")
      const teacherIdToUse = (user as any).teacherId || user.id
      const teacherRecord = storedTeachers.find((t: any) => t.id === teacherIdToUse)

      if (!teacherRecord) return

      const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${schoolId}`) || "[]")
      const classStudents = storedStudents.filter((s: any) => s.classId === selectedClass)
      setStudents(classStudents)

      const storedAttendance = JSON.parse(localStorage.getItem(`ikaabe_attendance_${schoolId}`) || "[]")
      const todayAttendance = storedAttendance.filter(
        (a: Attendance) => a.classId === selectedClass && a.date === selectedDate,
      )

      const records: Record<string, string> = {}
      todayAttendance.forEach((a: Attendance) => {
        records[a.studentId] = a.status
      })
      setAttendanceRecords(records)
    }
  }, [selectedClass, selectedDate, user])

  const handleTeacherCheckIn = () => {
    if (!user) return

    const schoolId = user.schoolId
    if (!schoolId) return

    const teacherIdToUse = (user as any).teacherId || user.id
    const now = new Date()
    const checkInTime = now.toISOString()

    const newAttendance: TeacherAttendance = {
      id: `tatt_${Date.now()}`,
      teacherId: teacherIdToUse,
      date: selectedDate,
      checkInTime,
      status: "present",
    }

    const storedAttendance = JSON.parse(localStorage.getItem(`ikaabe_teacher_attendance_${schoolId}`) || "[]")
    localStorage.setItem(`ikaabe_teacher_attendance_${schoolId}`, JSON.stringify([...storedAttendance, newAttendance]))
    setTeacherAttendance(newAttendance)
  }

  const handleTeacherCheckOut = () => {
    if (!user || !teacherAttendance) return

    const schoolId = user.schoolId
    if (!schoolId) return

    const teacherIdToUse = (user as any).teacherId || user.id
    const now = new Date()
    const checkOutTime = now.toISOString()

    const updatedAttendance = {
      ...teacherAttendance,
      checkOutTime,
    }

    const storedAttendance = JSON.parse(localStorage.getItem(`ikaabe_teacher_attendance_${schoolId}`) || "[]")
    const filteredAttendance = storedAttendance.filter((a: TeacherAttendance) => a.id !== teacherAttendance.id)
    localStorage.setItem(
      `ikaabe_teacher_attendance_${schoolId}`,
      JSON.stringify([...filteredAttendance, updatedAttendance]),
    )
    setTeacherAttendance(updatedAttendance)
  }

  const calculateWorkingHours = () => {
    if (!teacherAttendance?.checkInTime || !teacherAttendance?.checkOutTime) return "0"

    const checkIn = new Date(teacherAttendance.checkInTime)
    const checkOut = new Date(teacherAttendance.checkOutTime)
    const diff = checkOut.getTime() - checkIn.getTime()
    const hours = (diff / (1000 * 60 * 60)).toFixed(2)
    return hours
  }

  const handleMarkAttendance = (studentId: string, status: "present" | "absent" | "late" | "excused") => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: status,
    }))
  }

  const handleSaveAttendance = () => {
    if (!selectedClass || !user) return

    const schoolId = user.schoolId
    if (!schoolId) return

    const teacherIdToUse = (user as any).teacherId || user.id

    setSaving(true)
    const storedAttendance = JSON.parse(localStorage.getItem(`ikaabe_attendance_${schoolId}`) || "[]")

    const filteredAttendance = storedAttendance.filter(
      (a: Attendance) => !(a.classId === selectedClass && a.date === selectedDate),
    )

    const newAttendance: Attendance[] = Object.entries(attendanceRecords).map(([studentId, status]) => ({
      id: `att_${Date.now()}_${studentId}`,
      studentId,
      classId: selectedClass,
      date: selectedDate,
      status: status as "present" | "absent" | "late" | "excused",
      checkInTime: new Date().toISOString(),
      markedBy: teacherIdToUse,
      markedAt: new Date().toISOString(),
    }))

    localStorage.setItem(`ikaabe_attendance_${schoolId}`, JSON.stringify([...filteredAttendance, ...newAttendance]))
    setSaving(false)
    alert(t("attendanceSaved"))
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case "absent":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "late":
        return <Clock className="h-5 w-5 text-yellow-600" />
      case "excused":
        return <AlertCircle className="h-5 w-5 text-blue-600" />
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t("loading")}</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "teacher") {
    return null
  }

  const stats = {
    present: Object.values(attendanceRecords).filter((s) => s === "present").length,
    absent: Object.values(attendanceRecords).filter((s) => s === "absent").length,
    late: Object.values(attendanceRecords).filter((s) => s === "late").length,
    excused: Object.values(attendanceRecords).filter((s) => s === "excused").length,
  }

  return (
    <div className="space-y-6">
      {classes.length === 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800">{t("noClassesAssigned")}</CardTitle>
            <CardDescription className="text-yellow-700">
              Please contact your school administrator to assign classes to you.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("teacherCheckIn")}</CardTitle>
          <CardDescription>Track your working hours automatically</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              {teacherAttendance?.checkInTime && (
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="bg-green-600">
                    {t("checkedIn")}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(teacherAttendance.checkInTime).toLocaleTimeString()}
                  </span>
                </div>
              )}
              {teacherAttendance?.checkOutTime && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{t("checkedOut")}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(teacherAttendance.checkOutTime).toLocaleTimeString()}
                  </span>
                </div>
              )}
              {teacherAttendance?.checkInTime && teacherAttendance?.checkOutTime && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{t("workingHours")}:</span>
                  <span className="text-sm text-muted-foreground">
                    {calculateWorkingHours()} {t("hours")}
                  </span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {!teacherAttendance?.checkInTime && (
                <Button onClick={handleTeacherCheckIn}>
                  <LogIn className="h-4 w-4 mr-2" />
                  {t("checkIn")}
                </Button>
              )}
              {teacherAttendance?.checkInTime && !teacherAttendance?.checkOutTime && (
                <Button onClick={handleTeacherCheckOut} variant="secondary">
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("checkOut")}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedClass && students.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalPresent")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.present}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalAbsent")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalLate")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalExcused")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.excused}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("attendance")}</CardTitle>
          <CardDescription>{t("markAttendance")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("classes")}</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectClassFirst")} />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classItem) => (
                      <SelectItem key={classItem.id} value={classItem.id}>
                        {classItem.name} - {t("grade")} {classItem.grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("date")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-9 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {selectedClass ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    {t("students")} ({students.length})
                  </h3>
                  <Button size="sm" onClick={handleSaveAttendance} disabled={saving}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? t("loading") : t("saveAttendance")}
                  </Button>
                </div>

                {students.length > 0 ? (
                  <div className="space-y-2">
                    {students.map((student) => {
                      const status = attendanceRecords[student.id] || "not_marked"
                      return (
                        <div
                          key={student.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-semibold text-primary">
                                {student.name
                                  .split(" ")
                                  .map((n: string) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-muted-foreground">{student.email || student.phone}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {status !== "not_marked" && (
                              <div className="flex items-center gap-2 mr-4">
                                {getStatusIcon(status)}
                                <Badge variant={status === "present" ? "default" : "secondary"}>{t(status)}</Badge>
                              </div>
                            )}
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant={status === "present" ? "default" : "outline"}
                                className="h-8 w-8 p-0"
                                onClick={() => handleMarkAttendance(student.id, "present")}
                                title={t("markAsPresent")}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={status === "absent" ? "default" : "outline"}
                                className="h-8 w-8 p-0"
                                onClick={() => handleMarkAttendance(student.id, "absent")}
                                title={t("markAsAbsent")}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={status === "late" ? "default" : "outline"}
                                className="h-8 w-8 p-0"
                                onClick={() => handleMarkAttendance(student.id, "late")}
                                title={t("markAsLate")}
                              >
                                <Clock className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={status === "excused" ? "default" : "outline"}
                                className="h-8 w-8 p-0"
                                onClick={() => handleMarkAttendance(student.id, "excused")}
                                title={t("markAsExcused")}
                              >
                                <AlertCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">{t("noStudentsInClass")}</div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">{t("selectClassFirst")}</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
