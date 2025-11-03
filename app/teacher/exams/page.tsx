"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Calendar, Clock, FileText, TrendingUp } from "lucide-react"
import type { Exam } from "@/lib/types"

export default function TeacherExamsPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [exams, setExams] = useState<Exam[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newExam, setNewExam] = useState({
    name: "",
    subject: "",
    classId: "",
    date: "",
    duration: "",
    maxScore: "",
    term: "",
  })

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (user && user.role !== "teacher") {
      router.push("/")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user?.schoolId) {
      loadExams()
    }
  }, [user])

  const loadExams = () => {
    const stored = localStorage.getItem("ikaabe_exams")
    if (stored) {
      const allExams = JSON.parse(stored)
      const teacherExams = allExams.filter(
        (exam: Exam) => exam.schoolId === user?.schoolId && exam.teacherId === user?.id,
      )
      setExams(teacherExams)
    }
  }

  const handleAddExam = () => {
    if (!user?.schoolId) return

    const exam: Exam = {
      id: Date.now().toString(),
      schoolId: user.schoolId,
      classId: newExam.classId,
      teacherId: user.id,
      name: newExam.name,
      subject: newExam.subject,
      date: newExam.date,
      duration: Number.parseInt(newExam.duration),
      maxScore: Number.parseInt(newExam.maxScore),
      term: newExam.term,
      status: new Date(newExam.date) > new Date() ? "scheduled" : "completed",
      createdAt: new Date().toISOString(),
    }

    const stored = localStorage.getItem("ikaabe_exams")
    const allExams = stored ? JSON.parse(stored) : []
    allExams.push(exam)
    localStorage.setItem("ikaabe_exams", JSON.stringify(allExams))

    setExams([...exams, exam])
    setIsAddDialogOpen(false)
    setNewExam({
      name: "",
      subject: "",
      classId: "",
      date: "",
      duration: "",
      maxScore: "",
      term: "",
    })
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      scheduled: "secondary",
      ongoing: "default",
      completed: "outline",
    }
    return <Badge variant={variants[status]}>{t(status as any)}</Badge>
  }

  const upcomingExams = exams.filter((exam) => exam.status === "scheduled")
  const completedExams = exams.filter((exam) => exam.status === "completed")

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t("loading")}</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("exams")}</h1>
          <p className="text-muted-foreground">{t("dashboard")}</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("createExam")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t("createExam")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>{t("examName")}</Label>
                <Input
                  value={newExam.name}
                  onChange={(e) => setNewExam({ ...newExam, name: e.target.value })}
                  placeholder={t("examName")}
                />
              </div>
              <div>
                <Label>{t("subject")}</Label>
                <Input
                  value={newExam.subject}
                  onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })}
                  placeholder={t("subject")}
                />
              </div>
              <div>
                <Label>{t("date")}</Label>
                <Input
                  type="date"
                  value={newExam.date}
                  onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>
                    {t("duration")} ({t("minutes")})
                  </Label>
                  <Input
                    type="number"
                    value={newExam.duration}
                    onChange={(e) => setNewExam({ ...newExam, duration: e.target.value })}
                    placeholder="60"
                  />
                </div>
                <div>
                  <Label>{t("maxScore")}</Label>
                  <Input
                    type="number"
                    value={newExam.maxScore}
                    onChange={(e) => setNewExam({ ...newExam, maxScore: e.target.value })}
                    placeholder="100"
                  />
                </div>
              </div>
              <div>
                <Label>{t("term")}</Label>
                <Select value={newExam.term} onValueChange={(value) => setNewExam({ ...newExam, term: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("term")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Term 1">Term 1</SelectItem>
                    <SelectItem value="Term 2">Term 2</SelectItem>
                    <SelectItem value="Term 3">Term 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddExam} className="w-full">
                {t("add")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("exams")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{exams.length}</div>
            <p className="text-xs text-muted-foreground">{t("totalSchools")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("scheduled")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingExams.length}</div>
            <p className="text-xs text-muted-foreground">{t("exams")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("completed")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedExams.length}</div>
            <p className="text-xs text-muted-foreground">{t("exams")}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {t("scheduled")} {t("exams")}
            </CardTitle>
            <CardDescription>Upcoming exams</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingExams.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">{t("noExams")}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingExams.map((exam) => (
                  <Card key={exam.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{exam.name}</CardTitle>
                          <CardDescription>{exam.subject}</CardDescription>
                        </div>
                        {getStatusBadge(exam.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{new Date(exam.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {exam.duration} {t("minutes")}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {t("completed")} {t("exams")}
            </CardTitle>
            <CardDescription>Past exams</CardDescription>
          </CardHeader>
          <CardContent>
            {completedExams.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">{t("noExams")}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedExams.map((exam) => (
                  <Card key={exam.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{exam.name}</CardTitle>
                          <CardDescription>{exam.subject}</CardDescription>
                        </div>
                        {getStatusBadge(exam.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{new Date(exam.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="mt-4 bg-transparent">
                        {t("enterResults")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
