"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { SchoolAdminNav } from "@/components/school-admin-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Printer, Download } from "lucide-react"

export default function SchoolAdminGradesPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [selectedTerm, setSelectedTerm] = useState<string>("Term 1")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "school-admin") {
      router.push("/")
    }
  }, [user, router])

  useEffect(() => {
    if (user && user.role === "school-admin" && user.schoolId) {
      const schoolId = user.schoolId

      const storedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${schoolId}`) || "[]")
      const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${schoolId}`) || "[]")
      const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${schoolId}`) || "[]")
      const storedGrades = JSON.parse(localStorage.getItem(`ikaabe_grades_${schoolId}`) || "[]")

      setClasses(storedClasses)
      setStudents(storedStudents)
      setTeachers(storedTeachers)
      setGrades(storedGrades)
      setLoading(false)
    }
  }, [user])

  const calculateGrade = (total: number): string => {
    if (total >= 270) return "A+"
    if (total >= 240) return "A"
    if (total >= 210) return "B+"
    if (total >= 180) return "B"
    if (total >= 150) return "C+"
    if (total >= 120) return "C"
    if (total >= 90) return "D"
    return "F"
  }

  const getStudentGrades = () => {
    if (!selectedClass || !selectedSubject) return []

    const classStudents = students.filter((s) => s.classId === selectedClass)

    return classStudents.map((student) => {
      const studentGrades = grades.filter(
        (g) =>
          g.studentId === student.id &&
          g.classId === selectedClass &&
          g.subject === selectedSubject &&
          g.term === selectedTerm,
      )

      const midterm = studentGrades.find((g) => g.type === "midterm")?.score || 0
      const final = studentGrades.find((g) => g.type === "final")?.score || 0
      const assignment = studentGrades.find((g) => g.type === "assignment")?.score || 0
      const total = midterm + final + assignment
      const grade = calculateGrade(total)

      const teacherId = studentGrades[0]?.teacherId
      const teacher = teachers.find((t) => t.id === teacherId)

      return {
        student,
        midterm,
        final,
        assignment,
        total,
        grade,
        teacher: teacher?.name || "N/A",
      }
    })
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    const selectedClassName = classes.find((c) => c.id === selectedClass)?.name || "Class"
    const printContent = document.getElementById("grades-table")

    if (!printContent) return

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${selectedClassName} - ${selectedSubject} - ${selectedTerm} Grades</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; margin-bottom: 10px; }
            h2 { text-align: center; color: #666; margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f4f4f4; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .grade-a { color: #16a34a; font-weight: bold; }
            .grade-b { color: #2563eb; font-weight: bold; }
            .grade-c { color: #ea580c; font-weight: bold; }
            .grade-f { color: #dc2626; font-weight: bold; }
            @media print {
              body { margin: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>${selectedClassName} - ${selectedSubject}</h1>
          <h2>${selectedTerm} Grade Report</h2>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              }
            }
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  if (!user || user.role !== "school-admin") {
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

  const studentGrades = getStudentGrades()
  const selectedClassName = classes.find((c) => c.id === selectedClass)?.name || ""

  const subjects = Array.from(new Set(grades.map((g) => g.subject)))

  return (
    <>
      <SchoolAdminNav />

      <div className="space-y-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>View Student Grades</CardTitle>
            <CardDescription>View, print, and download grade reports submitted by teachers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Filters */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Select Class</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((classItem) => (
                        <SelectItem key={classItem.id} value={classItem.id}>
                          {classItem.name} - Grade {classItem.grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Select Subject</Label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.length > 0 ? (
                        subjects.map((subject) => (
                          <SelectItem key={subject} value={subject}>
                            {subject}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="" disabled>
                          No grades available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Select Term</Label>
                  <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a term" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Term 1">Term 1</SelectItem>
                      <SelectItem value="Term 2">Term 2</SelectItem>
                      <SelectItem value="Term 3">Term 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedClass && selectedSubject && studentGrades.length > 0 && (
                <div className="flex gap-2">
                  <Button onClick={handlePrint} variant="outline" size="sm">
                    <Printer className="h-4 w-4 mr-2" />
                    Print Report
                  </Button>
                  <Button onClick={handleDownloadPDF} variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              )}

              {/* Grades Table */}
              {selectedClass && selectedSubject ? (
                <div id="grades-table" className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      {selectedClassName} - {selectedSubject} - {selectedTerm}
                    </h3>
                    <p className="text-sm text-muted-foreground">{studentGrades.length} Students</p>
                  </div>

                  {studentGrades.length > 0 ? (
                    <div className="border border-border rounded-lg overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-muted">
                            <tr>
                              <th className="text-left p-3 font-semibold">Student Name</th>
                              <th className="text-center p-3 font-semibold">Midterm (100)</th>
                              <th className="text-center p-3 font-semibold">Final (100)</th>
                              <th className="text-center p-3 font-semibold">Assignment (100)</th>
                              <th className="text-center p-3 font-semibold">Total (300)</th>
                              <th className="text-center p-3 font-semibold">Grade</th>
                              <th className="text-left p-3 font-semibold">Teacher</th>
                            </tr>
                          </thead>
                          <tbody>
                            {studentGrades.map((item, index) => (
                              <tr key={item.student.id} className={index % 2 === 0 ? "bg-background" : "bg-muted/30"}>
                                <td className="p-3">
                                  <div>
                                    <p className="font-medium">{item.student.name}</p>
                                    <p className="text-xs text-muted-foreground">{item.student.email}</p>
                                  </div>
                                </td>
                                <td className="p-3 text-center">{item.midterm}</td>
                                <td className="p-3 text-center">{item.final}</td>
                                <td className="p-3 text-center">{item.assignment}</td>
                                <td className="p-3 text-center">
                                  <span className="font-semibold">{item.total}</span>
                                </td>
                                <td className="p-3 text-center">
                                  <Badge
                                    variant={
                                      item.grade.startsWith("A")
                                        ? "default"
                                        : item.grade.startsWith("B")
                                          ? "secondary"
                                          : item.grade === "F"
                                            ? "destructive"
                                            : "outline"
                                    }
                                  >
                                    {item.grade}
                                  </Badge>
                                </td>
                                <td className="p-3">{item.teacher}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      No grades available for this class and subject
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  Please select a class and subject to view grades
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
