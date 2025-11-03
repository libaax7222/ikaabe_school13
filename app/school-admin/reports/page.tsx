"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Download, TrendingUp, Users, GraduationCap, ClipboardCheck } from "lucide-react"
import type { Student, Teacher, Class, AttendanceRecord, Exam, FeePayment } from "@/lib/types"

export default function ReportsPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [isGenerating, setIsGenerating] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "school_admin") {
    return null
  }

  const convertToCSV = (data: any[], headers: string[]) => {
    const csvRows = []
    csvRows.push(headers.join(","))

    for (const row of data) {
      const values = headers.map((header) => {
        const value = row[header] || ""
        return `"${value}"`
      })
      csvRows.push(values.join(","))
    }

    return csvRows.join("\n")
  }

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const generateStudentEnrollmentReport = () => {
    setIsGenerating("student")
    try {
      const studentsData = localStorage.getItem(`ikaabe_students_${user.schoolId}`)
      const students: Student[] = studentsData ? JSON.parse(studentsData) : []

      const reportData = students.map((student) => ({
        ID: student.id,
        Name: student.name,
        Email: student.email,
        Phone: student.phone,
        Grade: student.grade,
        Class: student.class,
        "Enrollment Date": new Date(student.enrollmentDate).toLocaleDateString(),
        Status: student.status,
      }))

      const csv = convertToCSV(reportData, [
        "ID",
        "Name",
        "Email",
        "Phone",
        "Grade",
        "Class",
        "Enrollment Date",
        "Status",
      ])
      downloadCSV(csv, `student-enrollment-report-${new Date().toISOString().split("T")[0]}.csv`)
    } catch (error) {
      console.error("[v0] Error generating student report:", error)
      alert("Error generating report. Please try again.")
    } finally {
      setIsGenerating(null)
    }
  }

  const generateTeacherPerformanceReport = () => {
    setIsGenerating("teacher")
    try {
      const teachersData = localStorage.getItem(`ikaabe_teachers_${user.schoolId}`)
      const teachers: Teacher[] = teachersData ? JSON.parse(teachersData) : []

      const classesData = localStorage.getItem(`ikaabe_classes_${user.schoolId}`)
      const classes: Class[] = classesData ? JSON.parse(classesData) : []

      const reportData = teachers.map((teacher) => {
        const teacherClasses = classes.filter((c) => c.teacherId === teacher.id)
        return {
          ID: teacher.id,
          Name: teacher.name,
          Email: teacher.email,
          Phone: teacher.phone,
          Subject: teacher.subject,
          "Number of Classes": teacherClasses.length,
          Classes: teacherClasses.map((c) => c.name).join("; "),
          Status: teacher.status,
        }
      })

      const csv = convertToCSV(reportData, [
        "ID",
        "Name",
        "Email",
        "Phone",
        "Subject",
        "Number of Classes",
        "Classes",
        "Status",
      ])
      downloadCSV(csv, `teacher-performance-report-${new Date().toISOString().split("T")[0]}.csv`)
    } catch (error) {
      console.error("[v0] Error generating teacher report:", error)
      alert("Error generating report. Please try again.")
    } finally {
      setIsGenerating(null)
    }
  }

  const generateAttendanceSummary = () => {
    setIsGenerating("attendance")
    try {
      const attendanceData = localStorage.getItem(`ikaabe_attendance_${user.schoolId}`)
      const attendance: AttendanceRecord[] = attendanceData ? JSON.parse(attendanceData) : []

      const classesData = localStorage.getItem(`ikaabe_classes_${user.schoolId}`)
      const classes: Class[] = classesData ? JSON.parse(classesData) : []

      const reportData = attendance.map((record) => {
        const classInfo = classes.find((c) => c.id === record.classId)
        return {
          Date: new Date(record.date).toLocaleDateString(),
          Class: classInfo?.name || "Unknown",
          "Student ID": record.studentId,
          Status: record.status,
          Notes: record.notes || "",
        }
      })

      const csv = convertToCSV(reportData, ["Date", "Class", "Student ID", "Status", "Notes"])
      downloadCSV(csv, `attendance-summary-${new Date().toISOString().split("T")[0]}.csv`)
    } catch (error) {
      console.error("[v0] Error generating attendance report:", error)
      alert("Error generating report. Please try again.")
    } finally {
      setIsGenerating(null)
    }
  }

  const generateAcademicPerformanceReport = () => {
    setIsGenerating("academic")
    try {
      const examsData = localStorage.getItem(`ikaabe_exams_${user.schoolId}`)
      const exams: Exam[] = examsData ? JSON.parse(examsData) : []

      const reportData = exams.flatMap((exam) =>
        (exam.submissions || []).map((submission) => ({
          "Exam Title": exam.title,
          Subject: exam.subject,
          "Student ID": submission.studentId,
          Score: submission.score,
          "Max Score": exam.totalMarks,
          Percentage: ((submission.score / exam.totalMarks) * 100).toFixed(2) + "%",
          "Submitted At": new Date(submission.submittedAt).toLocaleDateString(),
        })),
      )

      const csv = convertToCSV(reportData, [
        "Exam Title",
        "Subject",
        "Student ID",
        "Score",
        "Max Score",
        "Percentage",
        "Submitted At",
      ])
      downloadCSV(csv, `academic-performance-report-${new Date().toISOString().split("T")[0]}.csv`)
    } catch (error) {
      console.error("[v0] Error generating academic report:", error)
      alert("Error generating report. Please try again.")
    } finally {
      setIsGenerating(null)
    }
  }

  const generateFinancialReport = () => {
    setIsGenerating("financial")
    try {
      const paymentsData = localStorage.getItem(`ikaabe_payments_${user.schoolId}`)
      const payments: FeePayment[] = paymentsData ? JSON.parse(paymentsData) : []

      const reportData = payments.map((payment) => ({
        ID: payment.id,
        "Student ID": payment.studentId,
        Amount: payment.amount,
        "Payment Date": new Date(payment.paymentDate).toLocaleDateString(),
        "Payment Method": payment.paymentMethod,
        Status: payment.status,
        "Fee Type": payment.feeType,
        Notes: payment.notes || "",
      }))

      const csv = convertToCSV(reportData, [
        "ID",
        "Student ID",
        "Amount",
        "Payment Date",
        "Payment Method",
        "Status",
        "Fee Type",
        "Notes",
      ])
      downloadCSV(csv, `financial-report-${new Date().toISOString().split("T")[0]}.csv`)
    } catch (error) {
      console.error("[v0] Error generating financial report:", error)
      alert("Error generating report. Please try again.")
    } finally {
      setIsGenerating(null)
    }
  }

  const generateCustomReport = () => {
    alert("Custom report builder coming soon! You can select specific criteria and generate custom reports.")
  }

  const reports = [
    {
      title: "Student Enrollment Report",
      description: "Complete list of all enrolled students with their details",
      icon: GraduationCap,
      color: "text-primary",
      onClick: generateStudentEnrollmentReport,
      type: "student",
    },
    {
      title: "Teacher Performance Report",
      description: "Overview of teacher activities and class management",
      icon: Users,
      color: "text-accent",
      onClick: generateTeacherPerformanceReport,
      type: "teacher",
    },
    {
      title: "Attendance Summary",
      description: "Monthly attendance statistics for all classes",
      icon: ClipboardCheck,
      color: "text-green-600",
      onClick: generateAttendanceSummary,
      type: "attendance",
    },
    {
      title: "Academic Performance",
      description: "Student grades and academic progress report",
      icon: TrendingUp,
      color: "text-blue-600",
      onClick: generateAcademicPerformanceReport,
      type: "academic",
    },
    {
      title: "Financial Report",
      description: "Fee collection and payment status overview",
      icon: FileText,
      color: "text-yellow-600",
      onClick: generateFinancialReport,
      type: "financial",
    },
    {
      title: "Custom Report",
      description: "Generate custom reports based on your criteria",
      icon: FileText,
      color: "text-purple-600",
      onClick: generateCustomReport,
      type: "custom",
    },
  ]

  return (
    <div className="space-y-6 mt-8">
      <Card>
        <CardHeader>
          <CardTitle>{t("reports")}</CardTitle>
          <CardDescription>Generate and download various school reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report, index) => {
              const Icon = report.icon
              return (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Icon className={`h-8 w-8 ${report.color}`} />
                    </div>
                    <CardTitle className="text-lg mt-2">{report.title}</CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full gap-2 bg-transparent"
                      variant="outline"
                      onClick={report.onClick}
                      disabled={isGenerating === report.type}
                    >
                      <Download className="h-4 w-4" />
                      {isGenerating === report.type ? "Generating..." : "Generate Report"}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
