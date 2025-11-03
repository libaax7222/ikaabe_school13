"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Users, ClipboardCheck, TrendingUp, Calendar, Bell, Award, FileText } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function TeacherDashboard() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [teacherClasses, setTeacherClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [todayAttendance, setTodayAttendance] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push("/login")
    } else if (user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router, isLoading])

  useEffect(() => {
    if (user && user.role === "teacher" && user.teacherId && user.schoolId) {
      const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${user.schoolId}`) || "[]")
      const teacherRecord = storedTeachers.find((t: any) => t.id === user.teacherId)

      if (!teacherRecord) {
        setLoading(false)
        return
      }

      const storedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${user.schoolId}`) || "[]")
      const filteredClasses = storedClasses.filter(
        (c: any) => teacherRecord.classIds && teacherRecord.classIds.includes(c.id),
      )
      setTeacherClasses(filteredClasses)

      const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${user.schoolId}`) || "[]")
      const classIds = filteredClasses.map((c: any) => c.id)
      const filteredStudents = storedStudents.filter((s: any) => classIds.includes(s.classId))
      setStudents(filteredStudents)

      const storedAttendance = JSON.parse(localStorage.getItem(`ikaabe_attendance_${user.schoolId}`) || "[]")
      const today = new Date().toISOString().split("T")[0]
      const todayRecords = storedAttendance.filter((a: any) => classIds.includes(a.classId) && a.date === today)
      setTodayAttendance(todayRecords)

      const storedGrades = JSON.parse(localStorage.getItem(`ikaabe_grades_${user.schoolId}`) || "[]")
      const teacherGrades = storedGrades.filter((g: any) => g.teacherId === user.teacherId)
      setGrades(teacherGrades)

      setLoading(false)
    }
  }, [user])

  if (isLoading || !user || user.role !== "teacher") {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  const attendanceRate =
    students.length > 0
      ? ((todayAttendance.filter((a) => a.status === "present").length / students.length) * 100).toFixed(1)
      : 0

  const recentGrades = grades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10)

  const studentsWithGrades = new Set(grades.map((g) => g.studentId))
  const studentsNeedingGrades = students.filter((s) => !studentsWithGrades.has(s.id))

  const averageGrade =
    grades.length > 0
      ? (grades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) / grades.length).toFixed(1)
      : 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h1>
        <p className="text-cyan-100">Manage your classes and track student progress</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-6 border-0 shadow-lg hover-lift bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 group"
          onClick={() => router.push("/teacher/attendance")}
        >
          <div className="h-12 w-12 rounded-xl bg-gradient-blue flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <ClipboardCheck className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold text-gray-900">{t("takeAttendance")}</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-6 border-0 shadow-lg hover-lift bg-gradient-to-br from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 group"
          onClick={() => router.push("/teacher/grades")}
        >
          <div className="h-12 w-12 rounded-xl bg-gradient-green flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold text-gray-900">{t("enterGrades")}</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-6 border-0 shadow-lg hover-lift bg-gradient-to-br from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 group"
          onClick={() => router.push("/teacher/classes")}
        >
          <div className="h-12 w-12 rounded-xl bg-gradient-orange flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold text-gray-900">{t("viewClasses")}</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-6 border-0 shadow-lg hover-lift bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 group"
          onClick={() => router.push("/teacher/schedule")}
        >
          <div className="h-12 w-12 rounded-xl bg-gradient-purple flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold text-gray-900">{t("viewSchedule")}</span>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-blue"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">{t("myClasses")}</CardTitle>
            <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{teacherClasses.length}</div>
            <p className="text-xs text-gray-600 font-medium mt-1">Active classes</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-green"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">{t("totalStudents")}</CardTitle>
            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Users className="h-6 w-6 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{students.length}</div>
            <p className="text-xs text-gray-600 font-medium mt-1">Across all classes</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-blue"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Today's Attendance</CardTitle>
            <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <ClipboardCheck className="h-6 w-6 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{attendanceRate}%</div>
            <p className="text-xs text-gray-600 font-medium mt-1">
              {todayAttendance.filter((a) => a.status === "present").length} present
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-green"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Grading</CardTitle>
            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Bell className="h-6 w-6 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{studentsNeedingGrades.length}</div>
            <p className="text-xs text-gray-600 font-medium mt-1">Students need grades</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-green"></div>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-600" />
                  Recent Grades
                </CardTitle>
                <CardDescription className="text-gray-600">Latest grades you've entered</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/teacher/grades")}
                className="text-gray-600"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentGrades.length > 0 ? (
              <div className="space-y-3">
                {recentGrades.map((grade) => {
                  const student = students.find((s) => s.id === grade.studentId)
                  const percentage = ((grade.score / grade.maxScore) * 100).toFixed(0)
                  return (
                    <div
                      key={grade.id}
                      className="flex items-center justify-between pb-3 border-b border-border last:border-0"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{student?.name || "Unknown Student"}</p>
                        <p className="text-sm text-gray-600">
                          {grade.subject} - {grade.term}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg text-gray-900">
                          {grade.score}/{grade.maxScore}
                        </p>
                        <Badge
                          variant={
                            Number(percentage) >= 70
                              ? "default"
                              : Number(percentage) >= 50
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {percentage}%
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No grades entered yet</p>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => router.push("/teacher/grades")}
                  className="mt-2 text-gray-600"
                >
                  Enter grades now
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
          <div className="h-1 bg-gradient-green"></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Grade Statistics
            </CardTitle>
            <CardDescription className="text-gray-600">Overview of student performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Average Grade</p>
                  <p className="text-2xl font-bold text-gray-900">{averageGrade}%</p>
                </div>
                <Award className="h-8 w-8 text-primary" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Grades</p>
                  <p className="text-xl font-bold text-gray-900">{grades.length}</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Graded Students</p>
                  <p className="text-xl font-bold text-gray-900">{studentsWithGrades.size}</p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-sm font-medium mb-2 text-gray-600">Grade Distribution</p>
                <div className="space-y-2">
                  {[
                    {
                      label: "Excellent (90-100%)",
                      count: grades.filter((g) => (g.score / g.maxScore) * 100 >= 90).length,
                      color: "bg-green-500",
                    },
                    {
                      label: "Good (70-89%)",
                      count: grades.filter((g) => {
                        const pct = (g.score / g.maxScore) * 100
                        return pct >= 70 && pct < 90
                      }).length,
                      color: "bg-blue-500",
                    },
                    {
                      label: "Fair (50-69%)",
                      count: grades.filter((g) => {
                        const pct = (g.score / g.maxScore) * 100
                        return pct >= 50 && pct < 70
                      }).length,
                      color: "bg-yellow-500",
                    },
                    {
                      label: "Poor (<50%)",
                      count: grades.filter((g) => (g.score / g.maxScore) * 100 < 50).length,
                      color: "bg-red-500",
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <span className="text-sm flex-1 text-gray-900">{item.label}</span>
                      <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
        <div className="h-1 bg-gradient-blue"></div>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-gray-900">{t("myClasses")}</CardTitle>
              <CardDescription className="text-gray-600">Classes you are teaching</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/teacher/classes")}
              className="text-gray-600"
            >
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {teacherClasses.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {teacherClasses.map((classItem) => {
                const classStudents = students.filter((s) => s.classId === classItem.id)
                return (
                  <Card
                    key={classItem.id}
                    className="hover:shadow-md transition-shadow cursor-pointer border-0 shadow-lg hover-lift overflow-hidden bg-white"
                  >
                    <div className="h-1 bg-gradient-blue"></div>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg text-gray-900">{classItem.name}</CardTitle>
                          <CardDescription className="text-gray-600">Grade {classItem.grade}</CardDescription>
                        </div>
                        <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-blue-600" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                          <Users className="h-6 w-6 text-blue-600" />
                        </div>
                        <span className="text-muted-foreground">Students:</span>
                        <span className="font-medium text-gray-900">{classStudents.length}</span>
                      </div>
                      {classItem.schedule && (
                        <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                          {classItem.schedule}
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline" className="flex-1 bg-transparent text-gray-600">
                          View Students
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1 text-gray-600"
                          onClick={() => router.push("/teacher/attendance")}
                        >
                          Take Attendance
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No classes assigned yet</p>
              <p className="text-sm mt-2">Contact your school admin to assign classes</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
        <div className="h-1 bg-gradient-blue"></div>
        <CardHeader>
          <CardTitle className="text-gray-900">Today's Schedule</CardTitle>
          <CardDescription className="text-gray-600">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teacherClasses.length > 0 ? (
            <div className="space-y-3">
              {teacherClasses.map((classItem, index) => (
                <div key={classItem.id} className="flex items-start gap-3 pb-3 border-b border-border last:border-0">
                  <div className="text-sm font-medium text-gray-600 min-w-[80px]">{classItem.schedule || "TBD"}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{classItem.name}</p>
                    <p className="text-sm text-gray-600">Grade {classItem.grade}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No schedule available</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
