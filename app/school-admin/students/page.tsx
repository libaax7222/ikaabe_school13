"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  GraduationCap,
  Search,
  Plus,
  MoreVertical,
  Mail,
  AlertCircle,
  Upload,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { mockStudents, mockClasses, mockGrades, mockAttendance } from "@/lib/mock-data"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { Student, Parent } from "@/lib/types"
import { Alert, AlertDescription } from "@/components/ui/alert"
import * as XLSX from "xlsx"

interface ImportPreviewStudent {
  fullName: string
  email: string
  phone: string
  className: string
  parentPhone: string
  paysFees: boolean
  isValid: boolean
  errors: string[]
}

export default function StudentsPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [importPreview, setImportPreview] = useState<ImportPreviewStudent[]>([])
  const [isImporting, setIsImporting] = useState(false)
  const [importResults, setImportResults] = useState<{ success: number; failed: number } | null>(null)

  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isGradesDialogOpen, setIsGradesDialogOpen] = useState(false)
  const [isAttendanceDialogOpen, setIsAttendanceDialogOpen] = useState(false)
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [students, setStudents] = useState(mockStudents)
  const [classes, setClasses] = useState(mockClasses)
  const [nameValidationError, setNameValidationError] = useState("")
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    classId: "",
    parentPhone: "",
    parentRelationship: "father" as "father" | "mother" | "guardian",
    paysFees: true, // Default to true (student pays fees)
  })
  const [messageData, setMessageData] = useState({
    subject: "",
    content: "",
  })

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user && user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user?.schoolId) {
      console.log("[v0] Students Page - Loading data for schoolId:", user.schoolId)

      const savedStudents = localStorage.getItem(`ikaabe_students_${user.schoolId}`)
      console.log("[v0] Students Page - Raw localStorage data:", savedStudents)

      if (savedStudents) {
        const parsedStudents = JSON.parse(savedStudents)
        console.log("[v0] Students Page - Parsed students:", parsedStudents.length, "students")
        setStudents(parsedStudents)
      } else {
        console.log("[v0] Students Page - No students found in localStorage")
      }

      const savedClasses = localStorage.getItem(`ikaabe_classes_${user.schoolId}`)
      if (savedClasses) {
        setClasses(JSON.parse(savedClasses))
      }
    }
  }, [user])

  if (isLoading || !user || user.role !== "school_admin") {
    return null
  }

  const schoolStudents = students.filter((s) => s.schoolId === user.schoolId)
  console.log("[v0] Students Page - After filtering:", schoolStudents.length, "students for schoolId:", user.schoolId)

  const schoolClasses = classes.filter((c) => c.schoolId === user.schoolId)

  const filteredStudents = schoolStudents.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchQuery.toLowerCase()),
  )
  console.log("[v0] Students Page - After search filter:", filteredStudents.length, "students")

  const extractParentName = (fullName: string): { studentName: string; parentName: string; isValid: boolean } => {
    const nameParts = fullName
      .trim()
      .split(/\s+/)
      .filter((part) => part.length > 0)

    if (nameParts.length < 4) {
      return {
        studentName: nameParts[0] || "",
        parentName: "",
        isValid: false,
      }
    }

    const studentName = nameParts[0] // 1st name = student
    const parentName = `${nameParts[1]} ${nameParts[2]}` // 2nd + 3rd names = parent

    return { studentName, parentName, isValid: true }
  }

  const handleNameChange = (value: string) => {
    setFormData({ ...formData, fullName: value })

    const nameParts = value
      .trim()
      .split(/\s+/)
      .filter((part) => part.length > 0)
    if (value && nameParts.length < 4) {
      setNameValidationError(t("minimumFourNames"))
    } else {
      setNameValidationError("")
    }
  }

  const handleAddStudent = () => {
    const { studentName, parentName, isValid } = extractParentName(formData.fullName)

    if (!isValid) {
      setNameValidationError(t("minimumFourNames"))
      return
    }

    const parent: Parent = {
      id: `parent-${Date.now()}`,
      schoolId: user.schoolId!,
      name: parentName,
      email: `parent-${formData.parentPhone.replace(/\s+/g, "")}@ikaabe.so`,
      phone: formData.parentPhone,
      password: "parent123",
      relationship: formData.parentRelationship,
      studentIds: [],
      createdAt: new Date().toISOString(),
    }

    const savedParents = localStorage.getItem("ikaabe_parents")
    const parents = savedParents ? JSON.parse(savedParents) : []
    parents.push(parent)
    localStorage.setItem("ikaabe_parents", JSON.stringify(parents))

    const newStudent = {
      id: `student-${Date.now()}`,
      schoolId: user.schoolId!,
      name: formData.fullName, // Full name stored
      email: formData.email,
      phone: formData.phone,
      classId: formData.classId,
      guardianName: parentName, // Extracted parent name (2nd + 3rd names)
      guardianPhone: formData.parentPhone,
      parentId: parent.id,
      status: "active" as const,
      enrollmentDate: new Date().toISOString().split("T")[0],
      dateOfBirth: "",
      paysFees: formData.paysFees,
    }

    const updatedStudents = [...students, newStudent]
    setStudents(updatedStudents)
    localStorage.setItem(`ikaabe_students_${user.schoolId}`, JSON.stringify(updatedStudents))

    const updatedParents = parents.map((p: Parent) =>
      p.id === parent.id ? { ...p, studentIds: [...p.studentIds, newStudent.id] } : p,
    )
    localStorage.setItem("ikaabe_parents", JSON.stringify(updatedParents))

    setFormData({
      fullName: "",
      email: "",
      phone: "",
      classId: "",
      parentPhone: "",
      parentRelationship: "father",
      paysFees: true,
    })
    setNameValidationError("")
    setIsAddDialogOpen(false)
  }

  const handleViewProfile = (student: Student) => {
    setSelectedStudent(student)
    setIsProfileDialogOpen(true)
  }

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student)
    setFormData({
      fullName: student.name, // Use full name as stored
      email: student.email || "",
      phone: student.phone || "",
      classId: student.classId,
      parentPhone: student.guardianPhone,
      parentRelationship: "father",
      paysFees: student.paysFees !== undefined ? student.paysFees : true,
    })
    setNameValidationError("")
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = () => {
    if (!selectedStudent) return

    const { studentName, parentName, isValid } = extractParentName(formData.fullName)

    if (!isValid) {
      setNameValidationError(t("minimumFourNames"))
      return
    }

    const updatedStudents = students.map((s) =>
      s.id === selectedStudent.id
        ? {
            ...s,
            name: formData.fullName, // Full name stored
            email: formData.email,
            phone: formData.phone,
            classId: formData.classId,
            guardianName: parentName, // Extracted parent name (2nd + 3rd names)
            guardianPhone: formData.parentPhone,
            paysFees: formData.paysFees,
          }
        : s,
    )

    setStudents(updatedStudents)
    localStorage.setItem(`ikaabe_students_${user.schoolId}`, JSON.stringify(updatedStudents))

    if (selectedStudent.parentId) {
      const savedParents = localStorage.getItem("ikaabe_parents")
      const parents = savedParents ? JSON.parse(savedParents) : []
      const updatedParents = parents.map((p: Parent) =>
        p.id === selectedStudent.parentId
          ? {
              ...p,
              name: parentName,
              phone: formData.parentPhone,
            }
          : p,
      )
      localStorage.setItem("ikaabe_parents", JSON.stringify(updatedParents))
    }

    setNameValidationError("")
    setIsEditDialogOpen(false)
    setSelectedStudent(null)
  }

  const handleViewGrades = (student: Student) => {
    setSelectedStudent(student)
    setIsGradesDialogOpen(true)
  }

  const handleViewAttendance = (student: Student) => {
    setSelectedStudent(student)
    setIsAttendanceDialogOpen(true)
  }

  const handleRemoveStudent = (student: Student) => {
    if (confirm(`Are you sure you want to remove ${student.name}?`)) {
      const updatedStudents = students.filter((s) => s.id !== student.id)
      setStudents(updatedStudents)
      localStorage.setItem(`ikaabe_students_${user.schoolId}`, JSON.stringify(updatedStudents))
    }
  }

  const handleSendMessage = (student: Student) => {
    setSelectedStudent(student)
    setIsMessageDialogOpen(true)
  }

  const handleSubmitMessage = () => {
    if (!selectedStudent) return

    const message = {
      id: `msg-${Date.now()}`,
      schoolId: user.schoolId!,
      parentId: selectedStudent.parentId || "",
      studentId: selectedStudent.id,
      subject: messageData.subject,
      content: messageData.content,
      type: "general" as const,
      sentBy: user.id,
      sentAt: new Date().toISOString(),
      read: false,
    }

    const savedMessages = localStorage.getItem("ikaabe_parent_messages")
    const messages = savedMessages ? JSON.Parse(savedMessages) : []
    messages.push(message)
    localStorage.setItem("ikaabe_parent_messages", JSON.stringify(messages))

    setMessageData({ subject: "", content: "" })
    setIsMessageDialogOpen(false)
    setSelectedStudent(null)
    alert("Message sent successfully!")
  }

  const getStudentGrades = (studentId: string) => {
    return mockGrades.filter((g) => g.studentId === studentId)
  }

  const getStudentAttendance = (studentId: string) => {
    return mockAttendance.filter((a) => a.studentId === studentId).slice(0, 10)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: "binary" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

        if (jsonData.length < 2) {
          alert("Excel file is empty or has no data rows")
          return
        }

        const headerRow = jsonData[0].map((h: any) =>
          String(h || "")
            .toLowerCase()
            .trim(),
        )
        console.log("[v0] Excel headers detected:", headerRow)

        // Find column indices based on header names (flexible matching)
        const findColumnIndex = (possibleNames: string[]): number => {
          for (const name of possibleNames) {
            const index = headerRow.findIndex((h) => h.includes(name.toLowerCase()))
            if (index !== -1) return index
          }
          return -1
        }

        const nameIndex = findColumnIndex(["full name", "name", "student name", "magaca"])
        const emailIndex = findColumnIndex(["email", "e-mail", "iimaylka"])
        const phoneIndex = findColumnIndex(["phone", "student phone", "telefoonka"])
        const classIndex = findColumnIndex(["class", "class name", "fasalka"])
        const parentPhoneIndex = findColumnIndex(["parent phone", "guardian phone", "telefoonka waalidka"])
        const feesIndex = findColumnIndex(["pays fees", "fee", "lacag"])

        console.log("[v0] Column indices:", {
          name: nameIndex,
          email: emailIndex,
          phone: phoneIndex,
          class: classIndex,
          parentPhone: parentPhoneIndex,
          fees: feesIndex,
        })

        // Validate required columns exist
        if (nameIndex === -1) {
          alert("Excel file must have a 'Full Name' or 'Name' column")
          return
        }
        if (classIndex === -1) {
          alert("Excel file must have a 'Class' or 'Class Name' column")
          return
        }
        if (parentPhoneIndex === -1) {
          alert("Excel file must have a 'Parent Phone' or 'Guardian Phone' column")
          return
        }

        // Parse data rows using detected column indices
        const parsedStudents: ImportPreviewStudent[] = jsonData
          .slice(1)
          .map((row, index) => {
            const fullName = String(row[nameIndex] || "").trim()
            const email = emailIndex !== -1 ? String(row[emailIndex] || "").trim() : ""
            const phone = phoneIndex !== -1 ? String(row[phoneIndex] || "").trim() : ""
            const className = String(row[classIndex] || "").trim()
            const parentPhone = String(row[parentPhoneIndex] || "").trim()
            const paysFeesValue =
              feesIndex !== -1
                ? String(row[feesIndex] || "yes")
                    .trim()
                    .toLowerCase()
                : "yes"
            const paysFees = paysFeesValue === "yes" || paysFeesValue === "haa" || paysFeesValue === "true"

            const errors: string[] = []

            // Validate full name (minimum 4 names)
            const nameParts = fullName.split(/\s+/).filter((p) => p.length > 0)
            if (nameParts.length < 4) {
              errors.push("Full name must have at least 4 names")
            }

            // Validate class exists
            const classExists = schoolClasses.some((c) => c.name.toLowerCase() === className.toLowerCase())
            if (!className) {
              errors.push("Class is required")
            } else if (!classExists) {
              errors.push(`Class "${className}" not found`)
            }

            // Validate parent phone
            if (!parentPhone) {
              errors.push("Parent phone is required")
            }

            return {
              fullName,
              email,
              phone,
              className,
              parentPhone,
              paysFees,
              isValid: errors.length === 0,
              errors,
            }
          })
          .filter((s) => s.fullName) // Remove empty rows

        console.log("[v0] Parsed students:", parsedStudents.length, "students")
        console.log("[v0] Valid students:", parsedStudents.filter((s) => s.isValid).length)
        console.log("[v0] Invalid students:", parsedStudents.filter((s) => !s.isValid).length)

        setImportPreview(parsedStudents)
        setImportResults(null)
      } catch (error) {
        console.error("[v0] Error parsing Excel file:", error)
        alert("Error parsing Excel file. Please check the format and try again.")
      }
    }
    reader.readAsBinaryString(file)
  }

  const handleBulkImport = () => {
    setIsImporting(true)
    let successCount = 0
    let failedCount = 0

    const validStudents = importPreview.filter((s) => s.isValid)
    const newStudents: Student[] = []
    const newParents: Parent[] = []

    validStudents.forEach((studentData) => {
      try {
        const nameParts = studentData.fullName
          .trim()
          .split(/\s+/)
          .filter((p) => p.length > 0)
        const studentName = nameParts[0]
        const parentName = `${nameParts[1]} ${nameParts[2]}`

        // Find class ID
        const classObj = schoolClasses.find((c) => c.name.toLowerCase() === studentData.className.toLowerCase())
        if (!classObj) {
          failedCount++
          return
        }

        // Create parent
        const parent: Parent = {
          id: `parent-${Date.now()}-${Math.random()}`,
          schoolId: user.schoolId!,
          name: parentName,
          email: `parent-${studentData.parentPhone.replace(/\s+/g, "")}@ikaabe.so`,
          phone: studentData.parentPhone,
          password: "parent123",
          relationship: "father",
          studentIds: [],
          createdAt: new Date().toISOString(),
        }

        // Create student
        const newStudent: Student = {
          id: `student-${Date.now()}-${Math.random()}`,
          schoolId: user.schoolId!,
          name: studentData.fullName,
          email: studentData.email || undefined,
          phone: studentData.phone || undefined,
          classId: classObj.id,
          guardianName: parentName,
          guardianPhone: studentData.parentPhone,
          parentId: parent.id,
          status: "active",
          enrollmentDate: new Date().toISOString().split("T")[0],
          dateOfBirth: "",
          paysFees: studentData.paysFees,
        }

        newStudents.push(newStudent)
        newParents.push(parent)
        successCount++
      } catch (error) {
        console.error("[v0] Error importing student:", error)
        failedCount++
      }
    })

    // Save to localStorage
    if (newStudents.length > 0) {
      const updatedStudents = [...students, ...newStudents]
      setStudents(updatedStudents)
      localStorage.setItem(`ikaabe_students_${user.schoolId}`, JSON.stringify(updatedStudents))

      // Save parents
      const savedParents = localStorage.getItem("ikaabe_parents")
      const existingParents = savedParents ? JSON.parse(savedParents) : []
      const updatedParents = [...existingParents, ...newParents]
      localStorage.setItem("ikaabe_parents", JSON.stringify(updatedParents))
    }

    setImportResults({ success: successCount, failed: failedCount })
    setIsImporting(false)
  }

  const handleDownloadTemplate = () => {
    const template = [
      ["Full Name", "Email", "Phone", "Class Name", "Parent Phone", "Pays Fees (Yes/No)"],
      ["Ahmed Mohamed Ali Hassan", "ahmed@example.com", "+252 61 234 5678", "Grade 1A", "+252 61 999 8888", "Yes"],
      ["Fatima Omar Abdi Mohamed", "fatima@example.com", "+252 62 345 6789", "Grade 2B", "+252 62 888 7777", "No"],
    ]

    const ws = XLSX.utils.aoa_to_sheet(template)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Students")
    XLSX.writeFile(wb, "student_import_template.xlsx")
  }

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{t("students")}</CardTitle>
                <CardDescription>Manage all students in your school</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setIsImportDialogOpen(true)} variant="outline" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Import Excel
                </Button>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    {t("addStudent")}
                  </Button>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>{t("addStudent")}</DialogTitle>
                      <DialogDescription>Add a new student to your school</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">
                          Magaca Oo Dhan (Full Name) *
                          <span className="text-sm text-muted-foreground ml-2">Minimum 4 magac (4 names)</span>
                        </Label>
                        <Input
                          id="fullName"
                          value={formData.fullName}
                          onChange={(e) => handleNameChange(e.target.value)}
                          placeholder="Ahmed Mohamed Ali Ahmed"
                        />
                        {nameValidationError && (
                          <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{nameValidationError}</AlertDescription>
                          </Alert>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email (Optional)</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="student@example.com"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone (Optional)</Label>
                          <Input
                            id="phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="+252 XX XXX XXXX"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="class">Class *</Label>
                          <Select
                            value={formData.classId}
                            onValueChange={(value) => setFormData({ ...formData, classId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select class" />
                            </SelectTrigger>
                            <SelectContent>
                              {schoolClasses.map((cls) => (
                                <SelectItem key={cls.id} value={cls.id}>
                                  {cls.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="parentPhone">Telefoonka Waalidka (Parent Phone) *</Label>
                          <Input
                            id="parentPhone"
                            value={formData.parentPhone}
                            onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                            placeholder="+252 XX XXX XXXX"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="relationship">{t("relationship")}</Label>
                        <Select
                          value={formData.parentRelationship}
                          onValueChange={(value: any) => setFormData({ ...formData, parentRelationship: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="father">{t("father")}</SelectItem>
                            <SelectItem value="mother">{t("mother")}</SelectItem>
                            <SelectItem value="guardian">{t("guardian")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">
                          ℹ️ Waalidka si toos ah ayuu u abuurmi doonaa oo wuxuu kasoo muuqan doonaa Parents section ka.
                          Fariin SMS ayaad u diri kartaa telefoonka. (Parent will be automatically created and will
                          appear in Parents section. You can send SMS or WhatsApp messages to the phone number.)
                        </p>
                      </div>
                      <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                        <Label className="text-base font-semibold">{t("doesStudentPayFees")} *</Label>
                        <p className="text-sm text-muted-foreground">
                          {t("studentPaysFees")} / {t("studentFeeExempt")}
                        </p>
                        <div className="flex gap-3">
                          <Button
                            type="button"
                            variant={formData.paysFees ? "default" : "outline"}
                            className="flex-1"
                            onClick={() => setFormData({ ...formData, paysFees: true })}
                          >
                            {t("yes")} - {t("paysFees")}
                          </Button>
                          <Button
                            type="button"
                            variant={!formData.paysFees ? "default" : "outline"}
                            className="flex-1"
                            onClick={() => setFormData({ ...formData, paysFees: false })}
                          >
                            {t("no")} - {t("feeExempt")}
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddStudent}
                        disabled={
                          !formData.fullName || !formData.classId || !formData.parentPhone || !!nameValidationError
                        }
                      >
                        Add Student
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="space-y-3">
                {filteredStudents.map((student) => {
                  const studentClass = schoolClasses.find((c) => c.id === student.classId)
                  return (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <GraduationCap className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{student.name}</h3>
                            <Badge variant={student.status === "active" ? "default" : "secondary"}>
                              {t(student.status)}
                            </Badge>
                            {student.paysFees !== undefined && (
                              <Badge variant={student.paysFees ? "outline" : "secondary"}>
                                {student.paysFees ? t("paysFees") : t("feeExempt")}
                              </Badge>
                            )}
                            {student.parentId && (
                              <Badge variant="outline" className="gap-1">
                                <Mail className="h-3 w-3" />
                                Parent
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium text-foreground">{studentClass?.name || "No class"}</span>
                            </div>
                            <div className="hidden md:block">{student.email}</div>
                            <div className="hidden md:block">{student.phone}</div>
                            <div className="hidden md:block">Guardian: {student.guardianName}</div>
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
                          <DropdownMenuItem onClick={() => handleViewProfile(student)}>
                            {t("viewProfile")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                            {t("editStudent")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewGrades(student)}>
                            {t("viewGrades")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewAttendance(student)}>
                            {t("viewAttendance")}
                          </DropdownMenuItem>
                          {student.parentId && (
                            <DropdownMenuItem onClick={() => handleSendMessage(student)}>
                              {t("sendMessageToParent")}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-destructive" onClick={() => handleRemoveStudent(student)}>
                            {t("removeStudent")}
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

      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("studentProfile")}</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{selectedStudent.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedStudent.email || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p className="font-medium">{selectedStudent.phone || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Class</Label>
                  <p className="font-medium">
                    {schoolClasses.find((c) => c.id === selectedStudent.classId)?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t("enrollmentDate")}</Label>
                  <p className="font-medium">{selectedStudent.enrollmentDate}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <Badge variant={selectedStudent.status === "active" ? "default" : "secondary"}>
                    {t(selectedStudent.status)}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Fee Status</Label>
                  <Badge variant={selectedStudent.paysFees ? "outline" : "secondary"}>
                    {selectedStudent.paysFees ? t("paysFees") : t("feeExempt")}
                  </Badge>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">{t("guardianInfo")}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Guardian Name</Label>
                    <p className="font-medium">{selectedStudent.guardianName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Guardian Phone</Label>
                    <p className="font-medium">{selectedStudent.guardianPhone}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("editStudent")}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-fullName">
                Magaca Oo Dhan (Full Name) *
                <span className="text-sm text-muted-foreground ml-2">Minimum 4 magac (4 names)</span>
              </Label>
              <Input
                id="edit-fullName"
                value={formData.fullName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ahmed Mohamed Ali Ahmed"
              />
              {nameValidationError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{nameValidationError}</AlertDescription>
                </Alert>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-class">Class *</Label>
                <Select
                  value={formData.classId}
                  onValueChange={(value) => setFormData({ ...formData, classId: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {schoolClasses.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-parentPhone">Telefoonka Waalidka *</Label>
                <Input
                  id="edit-parentPhone"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
              <Label className="text-base font-semibold">{t("doesStudentPayFees")} *</Label>
              <p className="text-sm text-muted-foreground">
                {t("studentPaysFees")} / {t("studentFeeExempt")}
              </p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={formData.paysFees ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setFormData({ ...formData, paysFees: true })}
                >
                  {t("yes")} - {t("paysFees")}
                </Button>
                <Button
                  type="button"
                  variant={!formData.paysFees ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setFormData({ ...formData, paysFees: false })}
                >
                  {t("no")} - {t("feeExempt")}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={!!nameValidationError}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isGradesDialogOpen} onOpenChange={setIsGradesDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {t("viewGrades")} - {selectedStudent?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedStudent && getStudentGrades(selectedStudent.id).length > 0 ? (
              getStudentGrades(selectedStudent.id).map((grade) => (
                <div key={grade.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{grade.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      {grade.term} - {grade.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {grade.score}/{grade.maxScore}
                    </p>
                    <p className="text-sm text-muted-foreground">{Math.round((grade.score / grade.maxScore) * 100)}%</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No grades available</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAttendanceDialogOpen} onOpenChange={setIsAttendanceDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {t("viewAttendance")} - {selectedStudent?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedStudent && getStudentAttendance(selectedStudent.id).length > 0 ? (
              getStudentAttendance(selectedStudent.id).map((attendance) => (
                <div key={attendance.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{attendance.date}</p>
                    {attendance.notes && <p className="text-sm text-muted-foreground">{attendance.notes}</p>}
                  </div>
                  <Badge
                    variant={
                      attendance.status === "present"
                        ? "default"
                        : attendance.status === "absent"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {t(attendance.status)}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No attendance records</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("sendMessageToParent")}</DialogTitle>
            <DialogDescription>Send a message to {selectedStudent?.guardianName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="msg-subject">{t("messageSubject")}</Label>
              <Input
                id="msg-subject"
                value={messageData.subject}
                onChange={(e) => setMessageData({ ...messageData, subject: e.target.value })}
                placeholder="Enter message subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="msg-content">{t("messageContent")}</Label>
              <Textarea
                id="msg-content"
                value={messageData.content}
                onChange={(e) => setMessageData({ ...messageData, content: e.target.value })}
                placeholder="Enter your message..."
                rows={6}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitMessage} disabled={!messageData.subject || !messageData.content}>
              <Mail className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Import Students from Excel
            </DialogTitle>
            <DialogDescription>
              Upload an Excel file (.xlsx, .xls, .csv) with student data to import multiple students at once
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Instructions */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Excel Format:</strong> Column 1: Full Name (4+ names), Column 2: Email, Column 3: Phone, Column
                4: Class Name, Column 5: Parent Phone, Column 6: Pays Fees (Yes/No)
              </AlertDescription>
            </Alert>

            {/* Download Template Button */}
            <Button onClick={handleDownloadTemplate} variant="outline" className="w-full gap-2 bg-transparent">
              <FileSpreadsheet className="h-4 w-4" />
              Download Excel Template
            </Button>

            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="excel-file">Upload Excel File</Label>
              <Input
                id="excel-file"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
            </div>

            {/* Preview Table */}
            {importPreview.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Preview ({importPreview.length} students)</h4>
                  <div className="flex gap-2 text-sm">
                    <span className="text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      {importPreview.filter((s) => s.isValid).length} Valid
                    </span>
                    <span className="text-red-600 flex items-center gap-1">
                      <XCircle className="h-4 w-4" />
                      {importPreview.filter((s) => !s.isValid).length} Invalid
                    </span>
                  </div>
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Full Name</th>
                          <th className="text-left p-2">Class</th>
                          <th className="text-left p-2">Parent Phone</th>
                          <th className="text-left p-2">Pays Fees</th>
                          <th className="text-left p-2">Errors</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importPreview.map((student, index) => (
                          <tr key={index} className={student.isValid ? "bg-green-50" : "bg-red-50"}>
                            <td className="p-2">
                              {student.isValid ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-600" />
                              )}
                            </td>
                            <td className="p-2">{student.fullName}</td>
                            <td className="p-2">{student.className}</td>
                            <td className="p-2">{student.parentPhone}</td>
                            <td className="p-2">
                              <Badge variant={student.paysFees ? "default" : "secondary"}>
                                {student.paysFees ? "Yes" : "No"}
                              </Badge>
                            </td>
                            <td className="p-2 text-xs text-red-600">{student.errors.join(", ")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Import Results */}
            {importResults && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Import Complete!</strong> Successfully imported {importResults.success} students.
                  {importResults.failed > 0 && ` ${importResults.failed} students failed to import.`}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setIsImportDialogOpen(false)
                setImportPreview([])
                setImportResults(null)
              }}
            >
              {importResults ? "Close" : "Cancel"}
            </Button>
            {importPreview.length > 0 && !importResults && (
              <Button
                onClick={handleBulkImport}
                disabled={isImporting || importPreview.filter((s) => s.isValid).length === 0}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                {isImporting ? "Importing..." : `Import ${importPreview.filter((s) => s.isValid).length} Students`}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
