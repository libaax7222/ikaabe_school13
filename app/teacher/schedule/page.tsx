"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock } from "lucide-react"
import { mockClasses } from "@/lib/mock-data"

export default function TeacherSchedulePage() {
  const { user, t } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "teacher") {
    return null
  }

  const teacherClasses = mockClasses.filter((c) => c.teacherId === user.id)

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            <CardTitle>{t("schedule")}</CardTitle>
          </div>
          <CardDescription>Your weekly teaching schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {weekDays.map((day) => (
              <div key={day} className="space-y-3">
                <h3 className="font-semibold text-lg border-b border-border pb-2">{day}</h3>
                <div className="space-y-2">
                  {teacherClasses.slice(0, 2).map((classItem, index) => (
                    <div
                      key={`${day}-${classItem.id}`}
                      className="flex items-start gap-3 p-3 border border-border rounded-lg"
                    >
                      <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold">{classItem.name}</p>
                          <span className="text-sm text-muted-foreground">
                            {index === 0 ? "8:00 - 9:30" : "10:00 - 11:30"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">Grade {classItem.grade} • Room 201</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
