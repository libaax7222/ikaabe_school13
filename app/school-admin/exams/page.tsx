"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { SchoolAdminNav } from "@/components/school-admin-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Calendar,
  Clock,
  FileText,
  TrendingUp,
  Users,
  Award,
  Printer,
  Download,
  BarChart3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import type { Exam, Grade, Student, Class, Teacher } from "@/lib/types"

export default function SchoolAdminExamsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [exams, setExams] = useState<Exam[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [selectedTerm, setSelectedTerm] = useState("Term 1")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newExam, setNewExam] = useState({
    name: "",
    subject: "",
    classId: "",
    teacherId: "",
    date: "",
    duration: "60",
    maxScore: "100",
    term: "Term 1",
    type: "midterm" as "midterm" | "final" | "quiz" | "test",
  })

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, router])

  useEffect(() => {
    if (user && user.role === "school_admin" && user.schoolId) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    if (!user?.schoolId) return

    const schoolId = user.schoolId
    const storedExams = JSON.parse(localStorage.getItem(`ikaabe_exams_${schoolId}`) || "[]")
    const storedGrades = JSON.parse(localStorage.getItem(`ikaabe_grades_${schoolId}`) || "[]")
    const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${schoolId}`) || "[]")
    const storedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${schoolId}`) || "[]")
    const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${schoolId}`) || "[]")

    setExams(storedExams)
    setGrades(storedGrades)
    setStudents(storedStudents)
    setClasses(storedClasses)
    setTeachers(storedTeachers)
    setLoading(false)
  }

  const handleCreateExam = () => {
    if (!user?.schoolId) return

    const exam: Exam = {
      id: `exam-${Date.now()}`,
      schoolId: user.schoolId,
      classId: newExam.classId,
      teacherId: newExam.teacherId,
      name: newExam.name,
      subject: newExam.subject,
      date: newExam.date,
      duration: Number.parseInt(newExam.duration),
      maxScore: Number.parseInt(newExam.maxScore),
      term: newExam.term,
      status: new Date(newExam.date) > new Date() ? "scheduled" : "completed",
      createdAt: new Date().toISOString(),
    }

    const updatedExams = [...exams, exam]
    localStorage.setItem(`ikaabe_exams_${user.schoolId}`, JSON.stringify(updatedExams))
    setExams(updatedExams)
    setIsCreateDialogOpen(false)
    setNewExam({
      name: "",
      subject: "",
      classId: "",
      teacherId: "",
      date: "",
      duration: "60",
      maxScore: "100",
      term: "Term 1",
      type: "midterm",
    })
  }

  // Calculate statistics
  const totalExams = exams.filter((e) => e.term === selectedTerm).length
  const upcomingExams = exams.filter((e) => e.status === "scheduled" && e.term === selectedTerm).length
  const completedExams = exams.filter((e) => e.status === "completed" && e.term === selectedTerm).length
  const termGrades = grades.filter((g) => g.term === selectedTerm)
  const averageScore =
    termGrades.length > 0 ? termGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) / termGrades.length : 0

  // Performance analysis
  const getPerformanceStats = () => {
    const totalStudents = students.length
    const gradedStudents = new Set(termGrades.map((g) => g.studentId)).size
    const excellentCount = termGrades.filter((g) => (g.score / g.maxScore) * 100 >= 90).length
    const goodCount = termGrades.filter((g) => {
      const percentage = (g.score / g.maxScore) * 100
      return percentage >= 70 && percentage < 90
    }).length
    const averageCount = termGrades.filter((g) => {
      const percentage = (g.score / g.maxScore) * 100
      return percentage >= 50 && percentage < 70
    }).length
    const poorCount = termGrades.filter((g) => (g.score / g.maxScore) * 100 < 50).length

    return {
      totalStudents,
      gradedStudents,
      excellentCount,
      goodCount,
      averageCount,
      poorCount,
      passRate:
        termGrades.length > 0
          ? ((termGrades.filter((g) => (g.score / g.maxScore) * 100 >= 50).length / termGrades.length) * 100).toFixed(1)
          : "0",
    }
  }

  const stats = getPerformanceStats()

  // Get top performers
  const getTopPerformers = () => {
    const studentScores = new Map<string, { total: number; count: number; student: Student }>()

    termGrades.forEach((grade) => {
      const student = students.find((s) => s.id === grade.studentId)
      if (!student) return

      const percentage = (grade.score / grade.maxScore) * 100
      const existing = studentScores.get(grade.studentId)

      if (existing) {
        existing.total += percentage
        existing.count += 1
      } else {
        studentScores.set(grade.studentId, { total: percentage, count: 1, student })
      }
    })

    return Array.from(studentScores.values())
      .map((item) => ({
        student: item.student,
        average: item.total / item.count,
      }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 5)
  }

  const topPerformers = getTopPerformers()

  const handlePrintReport = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    const printContent = document.getElementById("exam-report")
    if (!printContent) return

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Exam Report - ${selectedTerm}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; margin-bottom: 30px; }
            .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
            .stat-value { font-size: 24px; font-weight: bold; color: #2563eb; }
            .stat-label { color: #666; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f4f4f4; font-weight: bold; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); }
            }
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  if (!user || user.role !== "school_admin") {
    return null
  }

  if (loading) {
    return (
      <>
        <SchoolAdminNav />
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    )
  }

  return (
    <>
      <SchoolAdminNav />

      <div className="space-y-6 mt-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Exams Dashboard</h1>
            <p className="text-muted-foreground">Manage and analyze all school examinations</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedTerm} onValueChange={setSelectedTerm}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Term 1">Term 1</SelectItem>
                <SelectItem value="Term 2">Term 2</SelectItem>
                <SelectItem value="Term 3">Term 3</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Exam
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Exam</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Exam Name</Label>
                    <Input
                      value={newExam.name}
                      onChange={(e) => setNewExam({ ...newExam, name: e.target.value })}
                      placeholder="e.g., Midterm Math Exam"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Subject</Label>
                      <Select
                        value={newExam.subject}
                        onValueChange={(value) => setNewExam({ ...newExam, subject: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Math">Math</SelectItem>
                          <SelectItem value="Science">Science</SelectItem>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="History">History</SelectItem>
                          <SelectItem value="Geography">Geography</SelectItem>
                          <SelectItem value="Somali">Somali</SelectItem>
                          <SelectItem value="Arabic">Arabic</SelectItem>
                          <SelectItem value="Islamic Studies">Islamic Studies</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Exam Type</Label>
                      <Select
                        value={newExam.type}
                        onValueChange={(value: any) => setNewExam({ ...newExam, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="midterm">Midterm</SelectItem>
                          <SelectItem value="final">Final</SelectItem>
                          <SelectItem value="quiz">Quiz</SelectItem>
                          <SelectItem value="test">Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Class</Label>
                      <Select
                        value={newExam.classId}
                        onValueChange={(value) => setNewExam({ ...newExam, classId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select class" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Teacher</Label>
                      <Select
                        value={newExam.teacherId}
                        onValueChange={(value) => setNewExam({ ...newExam, teacherId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select teacher" />
                        </SelectTrigger>
                        <SelectContent>
                          {teachers.map((teacher) => (
                            <SelectItem key={teacher.id} value={teacher.id}>
                              {teacher.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={newExam.date}
                      onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Duration (minutes)</Label>
                      <Input
                        type="number"
                        value={newExam.duration}
                        onChange={(e) => setNewExam({ ...newExam, duration: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Score</Label>
                      <Input
                        type="number"
                        value={newExam.maxScore}
                        onChange={(e) => setNewExam({ ...newExam, maxScore: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Term</Label>
                    <Select value={newExam.term} onValueChange={(value) => setNewExam({ ...newExam, term: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Term 1">Term 1</SelectItem>
                        <SelectItem value="Term 2">Term 2</SelectItem>
                        <SelectItem value="Term 3">Term 3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleCreateExam} className="w-full">
                    Create Exam
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="exams">Exam Management</TabsTrigger>
            <TabsTrigger value="results">Results & Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalExams}</div>
                  <p className="text-xs text-muted-foreground">{selectedTerm}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{upcomingExams}</div>
                  <p className="text-xs text-muted-foreground">Scheduled</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{averageScore.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">School average</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.passRate}%</div>
                  <p className="text-xs text-muted-foreground">Students passing</p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Overview */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Distribution</CardTitle>
                  <CardDescription>Student performance breakdown for {selectedTerm}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Excellent (90-100%)</span>
                      <span className="text-sm text-muted-foreground">{stats.excellentCount} students</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{
                          width: `${termGrades.length > 0 ? (stats.excellentCount / termGrades.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Good (70-89%)</span>
                      <span className="text-sm text-muted-foreground">{stats.goodCount} students</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${termGrades.length > 0 ? (stats.goodCount / termGrades.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Average (50-69%)</span>
                      <span className="text-sm text-muted-foreground">{stats.averageCount} students</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-500"
                        style={{
                          width: `${termGrades.length > 0 ? (stats.averageCount / termGrades.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Below Average (&lt;50%)</span>
                      <span className="text-sm text-muted-foreground">{stats.poorCount} students</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500"
                        style={{ width: `${termGrades.length > 0 ? (stats.poorCount / termGrades.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Performers</CardTitle>
                  <CardDescription>Students with highest average scores</CardDescription>
                </CardHeader>
                <CardContent>
                  {topPerformers.length > 0 ? (
                    <div className="space-y-3">
                      {topPerformers.map((item, index) => (
                        <div key={item.student.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{item.student.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {classes.find((c) => c.id === item.student.classId)?.name}
                              </p>
                            </div>
                          </div>
                          <Badge variant="default">{item.average.toFixed(1)}%</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No grades available yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Exam Management Tab */}
          <TabsContent value="exams" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Scheduled Exams</CardTitle>
                <CardDescription>Manage exam timetable and scheduling</CardDescription>
              </CardHeader>
              <CardContent>
                {exams.filter((e) => e.term === selectedTerm).length > 0 ? (
                  <div className="space-y-4">
                    {exams
                      .filter((e) => e.term === selectedTerm)
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .map((exam) => {
                        const examClass = classes.find((c) => c.id === exam.classId)
                        const examTeacher = teachers.find((t) => t.id === exam.teacherId)
                        return (
                          <Card key={exam.id}>
                            <CardHeader>
                              <div className="flex items-start justify-between">
                                <div>
                                  <CardTitle className="text-lg">{exam.name}</CardTitle>
                                  <CardDescription>
                                    {exam.subject} • {examClass?.name}
                                  </CardDescription>
                                </div>
                                <Badge
                                  variant={
                                    exam.status === "scheduled"
                                      ? "secondary"
                                      : exam.status === "ongoing"
                                        ? "default"
                                        : "outline"
                                  }
                                >
                                  {exam.status}
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <span>{new Date(exam.date).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-muted-foreground" />
                                  <span>{exam.duration} minutes</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-muted-foreground" />
                                  <span>{examTeacher?.name || "N/A"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                  <span>Max: {exam.maxScore}</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">No exams scheduled for {selectedTerm}</p>
                    <Button className="mt-4" onClick={() => setIsCreateDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Exam
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Results & Analytics Tab */}
          <TabsContent value="results" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground">Enrolled students</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Graded Students</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.gradedStudents}</div>
                  <p className="text-xs text-muted-foreground">Have exam results</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Grading</CardTitle>
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStudents - stats.gradedStudents}</div>
                  <p className="text-xs text-muted-foreground">Need results</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Subject Performance</CardTitle>
                <CardDescription>Average scores by subject for {selectedTerm}</CardDescription>
              </CardHeader>
              <CardContent>
                {termGrades.length > 0 ? (
                  <div className="space-y-4">
                    {Array.from(new Set(termGrades.map((g) => g.subject))).map((subject) => {
                      const subjectGrades = termGrades.filter((g) => g.subject === subject)
                      const avgScore =
                        subjectGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) / subjectGrades.length
                      return (
                        <div key={subject} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{subject}</span>
                            <span className="text-sm text-muted-foreground">
                              {avgScore.toFixed(1)}% ({subjectGrades.length} grades)
                            </span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${avgScore}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No grades available for analysis</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Exam Report - {selectedTerm}</CardTitle>
                    <CardDescription>Comprehensive exam performance report</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handlePrintReport} variant="outline" size="sm">
                      <Printer className="h-4 w-4 mr-2" />
                      Print
                    </Button>
                    <Button onClick={handleDownloadPDF} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div id="exam-report" className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="border rounded-lg p-4">
                      <div className="text-2xl font-bold">{totalExams}</div>
                      <div className="text-sm text-muted-foreground">Total Exams</div>
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="text-2xl font-bold">{completedExams}</div>
                      <div className="text-sm text-muted-foreground">Completed</div>
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="text-2xl font-bold">{averageScore.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Average Score</div>
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="text-2xl font-bold">{stats.passRate}%</div>
                      <div className="text-sm text-muted-foreground">Pass Rate</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Performance Summary</h3>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-3 font-semibold">Category</th>
                            <th className="text-center p-3 font-semibold">Count</th>
                            <th className="text-center p-3 font-semibold">Percentage</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t">
                            <td className="p-3">Excellent (90-100%)</td>
                            <td className="p-3 text-center">{stats.excellentCount}</td>
                            <td className="p-3 text-center">
                              {termGrades.length > 0
                                ? ((stats.excellentCount / termGrades.length) * 100).toFixed(1)
                                : 0}
                              %
                            </td>
                          </tr>
                          <tr className="border-t bg-muted/30">
                            <td className="p-3">Good (70-89%)</td>
                            <td className="p-3 text-center">{stats.goodCount}</td>
                            <td className="p-3 text-center">
                              {termGrades.length > 0 ? ((stats.goodCount / termGrades.length) * 100).toFixed(1) : 0}%
                            </td>
                          </tr>
                          <tr className="border-t">
                            <td className="p-3">Average (50-69%)</td>
                            <td className="p-3 text-center">{stats.averageCount}</td>
                            <td className="p-3 text-center">
                              {termGrades.length > 0 ? ((stats.averageCount / termGrades.length) * 100).toFixed(1) : 0}%
                            </td>
                          </tr>
                          <tr className="border-t bg-muted/30">
                            <td className="p-3">Below Average (&lt;50%)</td>
                            <td className="p-3 text-center">{stats.poorCount}</td>
                            <td className="p-3 text-center">
                              {termGrades.length > 0 ? ((stats.poorCount / termGrades.length) * 100).toFixed(1) : 0}%
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
