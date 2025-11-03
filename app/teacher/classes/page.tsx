"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Users, GraduationCap } from "lucide-react"

export default function TeacherClassesPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [teacherClasses, setTeacherClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router])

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

      setLoading(false)
    }
  }, [user])

  if (!user || user.role !== "teacher") {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("myClasses")}</CardTitle>
          <CardDescription>Classes you are currently teaching</CardDescription>
        </CardHeader>
        <CardContent>
          {teacherClasses.length > 0 ? (
            <div className="space-y-6">
              {teacherClasses.map((classItem) => {
                const classStudents = students.filter((s) => s.classId === classItem.id)
                return (
                  <Card key={classItem.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{classItem.name}</CardTitle>
                          <CardDescription>Grade {classItem.grade}</CardDescription>
                        </div>
                        <BookOpen className="h-8 w-8 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Students</p>
                            <p className="text-lg font-semibold">{classStudents.length}</p>
                          </div>
                        </div>
                        {classItem.schedule && (
                          <div className="md:col-span-2">
                            <p className="text-sm text-muted-foreground">Schedule</p>
                            <p className="text-sm font-medium">{classItem.schedule}</p>
                          </div>
                        )}
                      </div>

                      {classStudents.length > 0 && (
                        <div className="border-t border-border pt-4">
                          <h4 className="font-semibold mb-3">Students in this class</h4>
                          <div className="grid gap-2 md:grid-cols-2">
                            {classStudents.slice(0, 6).map((student) => (
                              <div
                                key={student.id}
                                className="flex items-center gap-3 p-2 border border-border rounded-lg"
                              >
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                  <GraduationCap className="h-4 w-4 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{student.name}</p>
                                  <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          {classStudents.length > 6 && (
                            <p className="text-sm text-muted-foreground mt-2">
                              And {classStudents.length - 6} more students...
                            </p>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                          View All Students
                        </Button>
                        <Button size="sm" className="flex-1" onClick={() => router.push("/teacher/attendance")}>
                          Take Attendance
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 bg-transparent"
                          onClick={() => router.push("/teacher/grades")}
                        >
                          Enter Grades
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
    </div>
  )
}
