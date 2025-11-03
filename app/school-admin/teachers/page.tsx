"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

import { Badge } from "@/components/ui/badge"

import { Input } from "@/components/ui/input"

import { CardContent } from "@/components/ui/card"

import { Button } from "@/components/ui/button"

import { CardDescription } from "@/components/ui/card"

import { CardTitle } from "@/components/ui/card"

import { CardHeader } from "@/components/ui/card"

import { Card } from "@/components/ui/card"

// Removed duplicate imports for AlertDialog components
// import { AlertDialogAction } from "@/components/ui/alert-dialog"
// import { AlertDialogCancel } from "@/components/ui/alert-dialog"
// import { AlertDialogFooter } from "@/components/ui/alert-dialog"
// import { AlertDialogDescription } from "@/components/ui/alert-dialog"
// import { AlertDialogTitle } from "@/components/ui/alert-dialog"
// import { AlertDialogHeader } from "@/components/ui/alert-dialog"
// import { AlertDialogContent } from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import type { Teacher } from "@/lib/types"
import cn from "classnames"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Users, Search, Plus, MoreVertical, Clock, AlertCircle } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"

export default function TeachersPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [exams, setExams] = useState<any[]>([])
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [viewProfileOpen, setViewProfileOpen] = useState(false)
  const [editTeacherOpen, setEditTeacherOpen] = useState(false)
  const [assignClassesOpen, setAssignClassesOpen] = useState(false)
  const [viewScheduleOpen, setViewScheduleOpen] = useState(false)
  const [removeTeacherOpen, setRemoveTeacherOpen] = useState(false)
  const [attendanceDateFilter, setAttendanceDateFilter] = useState("all")
  const [customDate, setCustomDate] = useState<Date | undefined>(undefined)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subjects: "",
    password: "",
  })
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [selectedAddClasses, setSelectedAddClasses] = useState<string[]>([])
  const [editSelectedSubjects, setEditSelectedSubjects] = useState<string[]>([])
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subjects: "",
    password: "",
  })
  const [editSelectedClassIds, setEditSelectedClassIds] = useState<string[]>([])
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([])

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user && user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user?.schoolId) {
      const savedTeachers = localStorage.getItem(`ikaabe_teachers_${user.schoolId}`)

      if (savedTeachers) {
        const parsedTeachers = JSON.parse(savedTeachers)
        setTeachers(parsedTeachers)
      }

      const savedClasses = localStorage.getItem(`ikaabe_classes_${user.schoolId}`)
      if (savedClasses) {
        setClasses(JSON.parse(savedClasses))
      }

      const savedSubjects = localStorage.getItem(`ikaabe_subjects_${user.schoolId}`)
      if (savedSubjects) {
        setSubjects(JSON.parse(savedSubjects))
      }

      const savedStudents = localStorage.getItem(`ikaabe_students_${user.schoolId}`)
      if (savedStudents) {
        setStudents(JSON.parse(savedStudents))
      }

      const savedAttendance = localStorage.getItem(`ikaabe_attendance_${user.schoolId}`)
      if (savedAttendance) {
        setAttendanceRecords(JSON.parse(savedAttendance))
      }

      const savedExams = localStorage.getItem(`ikaabe_exams_${user.schoolId}`)
      if (savedExams) {
        setExams(JSON.parse(savedExams))
      }
    }
  }, [user])

  if (isLoading || !user || user.role !== "school_admin") {
    return null
  }

  const schoolTeachers = teachers.filter((t) => t.schoolId === user.schoolId)
  const schoolClasses = classes.filter((c) => c.schoolId === user.schoolId)
  const schoolSubjects = subjects.filter((s) => s.schoolId === user.schoolId && s.status === "active")

  const filteredTeachers = schoolTeachers.filter(
    (teacher) =>
      teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teacher.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddTeacher = () => {
    const newTeacher: Teacher = {
      id: `teacher-${Date.now()}`,
      schoolId: user.schoolId!,
      userId: `user-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subjects: selectedSubjects,
      classIds: selectedAddClasses,
      status: "active" as const,
      hireDate: new Date().toISOString().split("T")[0],
      attendanceRecords: [],
      examSubmissions: [],
    }

    const updatedTeachers = [...teachers, newTeacher]
    setTeachers(updatedTeachers)
    localStorage.setItem(`ikaabe_teachers_${user.schoolId}`, JSON.stringify(updatedTeachers))

    const teacherUser = {
      email: formData.email,
      password: formData.password,
      role: "teacher",
      schoolId: user.schoolId,
      name: formData.name,
    }
    const existingUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
    localStorage.setItem("ikaabe_users", JSON.stringify([...existingUsers, teacherUser]))

    setFormData({
      name: "",
      email: "",
      phone: "",
      subjects: "",
      password: "",
    })
    setSelectedSubjects([])
    setSelectedAddClasses([])
    setIsDialogOpen(false)
  }

  const handleViewProfile = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setViewProfileOpen(true)
  }

  const handleEditTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setEditFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      subjects: teacher.subjects.join(", "),
      password: "",
    })
    setEditSelectedSubjects(teacher.subjects)
    setEditSelectedClassIds(teacher.classIds)
    setEditTeacherOpen(true)
  }

  const handleSaveEdit = () => {
    if (!selectedTeacher) return

    const updatedTeachers = teachers.map((t) =>
      t.id === selectedTeacher.id
        ? {
            ...t,
            name: editFormData.name,
            email: editFormData.email,
            phone: editFormData.phone,
            subjects: editSelectedSubjects,
            classIds: editSelectedClassIds,
          }
        : t,
    )

    setTeachers(updatedTeachers)
    localStorage.setItem(`ikaabe_teachers_${user.schoolId}`, JSON.stringify(updatedTeachers))

    if (editFormData.password) {
      const existingUsers = JSON.parse(localStorage.getItem("ikaabe_users") || "[]")
      const updatedUsers = existingUsers.map((u: any) =>
        u.email === selectedTeacher.email ? { ...u, password: editFormData.password } : u,
      )
      localStorage.setItem("ikaabe_users", JSON.stringify(updatedUsers))
    }

    setEditTeacherOpen(false)
  }

  const handleAssignClasses = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setSelectedClassIds(teacher.classIds)
    setAssignClassesOpen(true)
  }

  const handleSaveClassAssignments = () => {
    if (!selectedTeacher) return

    const updatedTeachers = teachers.map((t) =>
      t.id === selectedTeacher.id ? { ...t, classIds: selectedClassIds } : t,
    )

    setTeachers(updatedTeachers)
    localStorage.setItem(`ikaabe_teachers_${user.schoolId}`, JSON.stringify(updatedTeachers))
    setAssignClassesOpen(false)
  }

  const handleViewSchedule = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setViewScheduleOpen(true)
  }

  const handleRemoveTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setRemoveTeacherOpen(true)
  }

  const handleConfirmRemove = () => {
    if (!selectedTeacher) return

    const updatedTeachers = teachers.filter((t) => t.id !== selectedTeacher.id)
    setTeachers(updatedTeachers)
    localStorage.setItem(`ikaabe_teachers_${user.schoolId}`, JSON.stringify(updatedTeachers))
    setRemoveTeacherOpen(false)
  }

  const getTeacherAttendanceStatus = (teacher: Teacher) => {
    const today = new Date().toISOString().split("T")[0]
    const todayAttendance = teacher.attendanceRecords?.find((a) => a.date === today)

    if (!todayAttendance) return { status: "absent", color: "text-destructive" }
    if (todayAttendance.checkOutTime) return { status: "checked_out", color: "text-muted-foreground" }
    return { status: "checked_in", color: "text-green-600" }
  }

  const getPendingExamsCount = (teacher: Teacher) => {
    return teacher.examSubmissions?.filter((e) => e.status === "pending").length || 0
  }

  const getTeacherStudents = (teacher: Teacher) => {
    return students.filter((s) => teacher.classIds.includes(s.classId))
  }

  const getTeacherAttendanceRecords = (teacher: Teacher) => {
    const teacherStudentIds = getTeacherStudents(teacher).map((s) => s.id)
    return attendanceRecords.filter((a) => teacherStudentIds.includes(a.studentId))
  }

  const getFilteredAttendanceRecords = (teacher: Teacher) => {
    const allRecords = getTeacherAttendanceRecords(teacher)

    if (attendanceDateFilter === "all") {
      return allRecords
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    let startDate = new Date()

    if (attendanceDateFilter === "today") {
      startDate = today
    } else if (attendanceDateFilter === "week") {
      startDate = new Date(today)
      startDate.setDate(today.getDate() - 7)
    } else if (attendanceDateFilter === "month") {
      startDate = new Date(today)
      startDate.setMonth(today.getMonth() - 1)
    } else if (attendanceDateFilter === "custom" && customDate) {
      const selectedDate = new Date(customDate)
      selectedDate.setHours(0, 0, 0, 0)
      return allRecords.filter((record) => {
        const recordDate = new Date(record.date)
        recordDate.setHours(0, 0, 0, 0)
        return recordDate.getTime() === selectedDate.getTime()
      })
    }

    return allRecords.filter((record) => {
      const recordDate = new Date(record.date)
      recordDate.setHours(0, 0, 0, 0)
      return recordDate >= startDate
    })
  }

  const getTeacherExams = (teacher: Teacher) => {
    return exams.filter((e) => teacher.classIds.includes(e.classId))
  }

  return (
    <>
      <div className="space-y-6 mt-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{t("teachers")}</CardTitle>
                <CardDescription>Manage all teachers in your school</CardDescription>
              </div>
              <Button className="gap-2" onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                {t("addTeacher")}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search teachers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="space-y-3">
                {filteredTeachers.map((teacher) => {
                  const teacherClasses = schoolClasses.filter((c) => teacher.classIds.includes(c.id))
                  const attendanceStatus = getTeacherAttendanceStatus(teacher)
                  const pendingExams = getPendingExamsCount(teacher)

                  return (
                    <div
                      key={teacher.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <Users className="h-6 w-6 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{teacher.name}</h3>
                            <Badge variant={teacher.status === "active" ? "default" : "secondary"}>
                              {t(teacher.status)}
                            </Badge>
                            <div className={`flex items-center gap-1 text-xs ${attendanceStatus.color}`}>
                              <Clock className="h-3 w-3" />
                              <span className="capitalize">{attendanceStatus.status.replace("_", " ")}</span>
                            </div>
                            {pendingExams > 0 && (
                              <Badge variant="outline" className="gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {pendingExams} {t("pendingExams")}
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium text-foreground">{teacher.subjects.join(", ")}</span>
                            </div>
                            <div className="hidden md:block">{teacher.email}</div>
                            <div className="hidden md:block">{teacher.phone}</div>
                            <div className="hidden md:block">
                              {teacherClasses.length} {teacherClasses.length === 1 ? "class" : "classes"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewProfile(teacher)}>
                            {t("viewProfile")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditTeacher(teacher)}>
                            {t("editTeacher")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleAssignClasses(teacher)}>
                            {t("assignClasses")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewSchedule(teacher)}>
                            {t("viewSchedule")}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleRemoveTeacher(teacher)}>
                            {t("removeTeacher")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={viewProfileOpen} onOpenChange={setViewProfileOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("teacherProfile")}</DialogTitle>
            <DialogDescription>View teacher details and performance</DialogDescription>
          </DialogHeader>
          {selectedTeacher && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="details">{t("teacherDetails")}</TabsTrigger>
                <TabsTrigger value="students">
                  {t("students")} ({getTeacherStudents(selectedTeacher).length})
                </TabsTrigger>
                <TabsTrigger value="attendance">
                  {t("attendance")} ({getFilteredAttendanceRecords(selectedTeacher).length})
                </TabsTrigger>
                <TabsTrigger value="exams">
                  {t("exams")} ({getTeacherExams(selectedTeacher).length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">{t("name")}</Label>
                    <p className="font-medium">{selectedTeacher.name}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">{t("email")}</Label>
                    <p className="font-medium">{selectedTeacher.email}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">{t("phone")}</Label>
                    <p className="font-medium">{selectedTeacher.phone}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">{t("hireDate")}</Label>
                    <p className="font-medium">{selectedTeacher.hireDate}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">{t("subject")}</Label>
                    <p className="font-medium">{selectedTeacher.subjects.join(", ")}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">{t("assignedClasses")}</Label>
                    <p className="font-medium">
                      {schoolClasses.filter((c) => selectedTeacher.classIds.includes(c.id)).length} classes
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2 block">{t("assignedClasses")}</Label>
                  <div className="space-y-2">
                    {schoolClasses
                      .filter((c) => selectedTeacher.classIds.includes(c.id))
                      .map((cls) => {
                        const classStudents = students.filter((s) => s.classId === cls.id)
                        return (
                          <div key={cls.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{cls.name}</p>
                              <p className="text-sm text-muted-foreground">Grade {cls.grade}</p>
                            </div>
                            <Badge>{classStudents.length} students</Badge>
                          </div>
                        )
                      })}
                    {selectedTeacher.classIds.length === 0 && (
                      <p className="text-sm text-muted-foreground">{t("noClassesAssigned")}</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="students" className="space-y-4">
                <div className="space-y-3">
                  {getTeacherStudents(selectedTeacher).length > 0 ? (
                    getTeacherStudents(selectedTeacher).map((student) => {
                      const studentClass = schoolClasses.find((c) => c.id === student.classId)
                      return (
                        <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {studentClass?.name || "Unknown Class"} • {student.email}
                            </p>
                          </div>
                          <Badge variant={student.status === "active" ? "default" : "secondary"}>
                            {t(student.status)}
                          </Badge>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      {t("noStudents")} - No students in assigned classes
                    </p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="attendance" className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <Label className="text-sm font-medium">Filter by Date</Label>
                  <div className="flex items-center gap-2">
                    <Select value={attendanceDateFilter} onValueChange={setAttendanceDateFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Waqti kasta (All Time)</SelectItem>
                        <SelectItem value="today">Maanta (Today)</SelectItem>
                        <SelectItem value="week">Toddobaadkii hore (Last Week)</SelectItem>
                        <SelectItem value="month">Bishii hore (Last Month)</SelectItem>
                        <SelectItem value="custom">Taariikh gooni ah (Custom Date)</SelectItem>
                      </SelectContent>
                    </Select>

                    {attendanceDateFilter === "custom" && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-[200px] justify-start text-left font-normal",
                              !customDate && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {customDate ? format(customDate, "PPP") : "Dooro taariikh (Pick date)"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={customDate} onSelect={setCustomDate} initialFocus />
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {getFilteredAttendanceRecords(selectedTeacher).length > 0 ? (
                    getFilteredAttendanceRecords(selectedTeacher)
                      .slice(0, 20)
                      .map((record) => {
                        const student = students.find((s) => s.id === record.studentId)
                        const studentClass = schoolClasses.find((c) => c.id === record.classId)
                        return (
                          <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium">{student?.name || "Unknown Student"}</p>
                              <p className="text-sm text-muted-foreground">
                                {studentClass?.name || "Unknown Class"} • {record.date}
                              </p>
                            </div>
                            <Badge
                              variant={
                                record.status === "present"
                                  ? "default"
                                  : record.status === "absent"
                                    ? "destructive"
                                    : "secondary"
                              }
                            >
                              {t(record.status)}
                            </Badge>
                          </div>
                        )
                      })
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      {t("noData")} - No attendance records found for selected period
                    </p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="exams" className="space-y-4">
                <div className="space-y-3">
                  {getTeacherExams(selectedTeacher).length > 0 ? (
                    getTeacherExams(selectedTeacher).map((exam) => {
                      const examClass = schoolClasses.find((c) => c.id === exam.classId)
                      return (
                        <div key={exam.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium">{exam.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {examClass?.name || "Unknown Class"} • {exam.subject} • {exam.date}
                            </p>
                          </div>
                          <Badge
                            variant={
                              exam.status === "completed"
                                ? "default"
                                : exam.status === "upcoming"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {t(exam.status)}
                          </Badge>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      {t("noExams")} - No exams found for this teacher's classes
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editTeacherOpen} onOpenChange={setEditTeacherOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("editTeacher")}</DialogTitle>
            <DialogDescription>Update teacher information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Teacher Name *</Label>
                <Input
                  id="edit-name"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone *</Label>
                <Input
                  id="edit-phone"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-password">New Password (leave empty to keep current)</Label>
                <Input
                  id="edit-password"
                  type="password"
                  value={editFormData.password}
                  onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  placeholder="Enter new password to change"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subjects *</Label>
              <div className="border rounded-lg p-3 max-h-[200px] overflow-y-auto space-y-2">
                {schoolSubjects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No subjects available. Please create subjects first.
                  </p>
                ) : (
                  schoolSubjects.map((subject) => (
                    <div key={subject.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`edit-subject-${subject.id}`}
                        checked={editSelectedSubjects.includes(subject.name)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setEditSelectedSubjects([...editSelectedSubjects, subject.name])
                          } else {
                            setEditSelectedSubjects(editSelectedSubjects.filter((s) => s !== subject.name))
                          }
                        }}
                      />
                      <Label htmlFor={`edit-subject-${subject.id}`} className="cursor-pointer flex-1">
                        <div className="flex items-center justify-between">
                          <span>{subject.name}</span>
                          <span className="text-xs text-muted-foreground">{subject.code}</span>
                        </div>
                      </Label>
                    </div>
                  ))
                )}
              </div>
              {editSelectedSubjects.length > 0 && (
                <p className="text-sm text-muted-foreground">Selected: {editSelectedSubjects.join(", ")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold">Assigned Classes</Label>
              <p className="text-sm text-muted-foreground">Add or remove classes for this teacher</p>
              <div className="border rounded-lg p-3 max-h-[200px] overflow-y-auto space-y-2 bg-muted/30">
                {schoolClasses.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground mb-2">
                      No classes available. Please create classes first.
                    </p>
                  </div>
                ) : (
                  schoolClasses.map((cls) => {
                    const classStudents = students.filter((s) => s.classId === cls.id)
                    return (
                      <div key={cls.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Checkbox
                          id={cls.id}
                          checked={editSelectedClassIds.includes(cls.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setEditSelectedClassIds([...editSelectedClassIds, cls.id])
                            } else {
                              setEditSelectedClassIds(editSelectedClassIds.filter((id) => id !== cls.id))
                            }
                          }}
                        />
                        <Label htmlFor={cls.id} className="flex-1 cursor-pointer">
                          <div>
                            <p className="font-medium">{cls.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Grade {cls.grade} • {classStudents.length} students
                            </p>
                          </div>
                        </Label>
                      </div>
                    )
                  })
                )}
              </div>
              {editSelectedClassIds.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Selected:</span>
                  {editSelectedClassIds.map((classId) => {
                    const cls = schoolClasses.find((c) => c.id === classId)
                    return cls ? (
                      <Badge key={classId} variant="secondary">
                        {cls.name}
                      </Badge>
                    ) : null
                  })}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTeacherOpen(false)}>
              {t("cancel")}
            </Button>
            <Button onClick={handleSaveEdit}>{t("save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={assignClassesOpen} onOpenChange={setAssignClassesOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("assignClasses")}</DialogTitle>
            <DialogDescription>{t("selectClasses")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4 max-h-[400px] overflow-y-auto">
            {schoolClasses.map((cls) => (
              <div key={cls.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                <Checkbox
                  id={cls.id}
                  checked={selectedClassIds.includes(cls.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedClassIds([...selectedClassIds, cls.id])
                    } else {
                      setSelectedClassIds(selectedClassIds.filter((id) => id !== cls.id))
                    }
                  }}
                />
                <Label htmlFor={cls.id} className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">{cls.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Grade {cls.grade} • {cls.studentsCount} students
                    </p>
                  </div>
                </Label>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignClassesOpen(false)}>
              {t("cancel")}
            </Button>
            <Button onClick={handleSaveClassAssignments}>{t("save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewScheduleOpen} onOpenChange={setViewScheduleOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("teacherSchedule")}</DialogTitle>
            <DialogDescription>View teacher's class schedule</DialogDescription>
          </DialogHeader>
          {selectedTeacher && (
            <div className="space-y-4 py-4">
              {schoolClasses
                .filter((c) => selectedTeacher.classIds.includes(c.id))
                .map((cls) => (
                  <div key={cls.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{cls.name}</h4>
                      <Badge>Grade {cls.grade}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{cls.schedule || "No schedule set"}</p>
                  </div>
                ))}
              {selectedTeacher.classIds.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">{t("noClassesAssigned")}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={removeTeacherOpen} onOpenChange={setRemoveTeacherOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirmRemove")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("confirmRemoveTeacher")} {t("thisActionCannotBeUndone")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRemove} className="bg-destructive text-destructive-foreground">
              {t("removeTeacher")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("addTeacher")}</DialogTitle>
            <DialogDescription>Add a new teacher to your school</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Teacher Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter teacher name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="teacher@example.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+252 61 234 5678"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subjects *</Label>
              <div className="border rounded-lg p-3 max-h-[200px] overflow-y-auto space-y-2">
                {schoolSubjects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No subjects available. Please create subjects first.
                  </p>
                ) : (
                  schoolSubjects.map((subject) => (
                    <div key={subject.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`subject-${subject.id}`}
                        checked={selectedSubjects.includes(subject.name)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedSubjects([...selectedSubjects, subject.name])
                          } else {
                            setSelectedSubjects(selectedSubjects.filter((s) => s !== subject.name))
                          }
                        }}
                      />
                      <Label htmlFor={`subject-${subject.id}`} className="cursor-pointer flex-1">
                        <div className="flex items-center justify-between">
                          <span>{subject.name}</span>
                          <span className="text-xs text-muted-foreground">{subject.code}</span>
                        </div>
                      </Label>
                    </div>
                  ))
                )}
              </div>
              {selectedSubjects.length > 0 && (
                <p className="text-sm text-muted-foreground">Selected: {selectedSubjects.join(", ")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold">Assign Classes (Optional)</Label>
              <p className="text-sm text-muted-foreground">Select classes for this teacher</p>
              <div className="border rounded-lg p-3 max-h-[200px] overflow-y-auto space-y-2 bg-muted/30">
                {schoolClasses.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground mb-2">
                      No classes available. You can assign classes later.
                    </p>
                  </div>
                ) : (
                  schoolClasses.map((cls) => {
                    const classStudents = students.filter((s) => s.classId === cls.id)
                    return (
                      <div key={cls.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Checkbox
                          id={`add-class-${cls.id}`}
                          checked={selectedAddClasses.includes(cls.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedAddClasses([...selectedAddClasses, cls.id])
                            } else {
                              setSelectedAddClasses(selectedAddClasses.filter((id) => id !== cls.id))
                            }
                          }}
                        />
                        <Label htmlFor={`add-class-${cls.id}`} className="flex-1 cursor-pointer">
                          <div>
                            <p className="font-medium">{cls.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Grade {cls.grade} • {classStudents.length} students
                            </p>
                          </div>
                        </Label>
                      </div>
                    )
                  })
                )}
              </div>
              {selectedAddClasses.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Selected:</span>
                  {selectedAddClasses.map((classId) => {
                    const cls = schoolClasses.find((c) => c.id === classId)
                    return cls ? (
                      <Badge key={classId} variant="secondary">
                        {cls.name}
                      </Badge>
                    ) : null
                  })}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              onClick={handleAddTeacher}
              disabled={
                !formData.name ||
                !formData.email ||
                !formData.phone ||
                !formData.password ||
                selectedSubjects.length === 0
              }
            >
              {t("addTeacher")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
