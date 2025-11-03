"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Save } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

type StudentGrade = {
  studentId: string
  midterm: number
  final: number
  assignment: number
  total: number
  grade: string
}

export default function TeacherGradesPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [teacherClasses, setTeacherClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [selectedTerm, setSelectedTerm] = useState<string>("Term 1")
  const [studentGrades, setStudentGrades] = useState<Record<string, StudentGrade>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "teacher") {
      router.push("/")
    }
  }, [user, router])

  useEffect(() => {
    if (user && user.role === "teacher" && user.schoolId) {
      const schoolId = user.schoolId

      const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${schoolId}`) || "[]")
      const teacherRecord = storedTeachers.find((t: any) => t.id === user.teacherId)

      if (!teacherRecord) {
        console.error("[v0] Teacher record not found")
        setLoading(false)
        return
      }

      if (teacherRecord.subjects && Array.isArray(teacherRecord.subjects)) {
        setTeacherSubjects(teacherRecord.subjects)
      }

      const storedClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${schoolId}`) || "[]")
      const filteredClasses = storedClasses.filter(
        (c: any) => teacherRecord.classIds && teacherRecord.classIds.includes(c.id),
      )

      console.log("[v0] Grades Page - Loaded classes:", filteredClasses.length, "for teacher:", user.teacherId)
      setTeacherClasses(filteredClasses)

      const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${schoolId}`) || "[]")
      setStudents(storedStudents)

      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (selectedClass && user?.schoolId) {
      const storedGrades = JSON.parse(localStorage.getItem(`ikaabe_grades_${user.schoolId}`) || "[]")
      const classStudents = students.filter((s) => s.classId === selectedClass)

      const gradesMap: Record<string, StudentGrade> = {}
      classStudents.forEach((student) => {
        const existingGrades = storedGrades.filter(
          (g: any) =>
            g.studentId === student.id &&
            g.classId === selectedClass &&
            g.term === selectedTerm &&
            g.subject === selectedSubject,
        )

        const midterm = existingGrades.find((g: any) => g.type === "midterm")?.score || 0
        const final = existingGrades.find((g: any) => g.type === "final")?.score || 0
        const assignment = existingGrades.find((g: any) => g.type === "assignment")?.score || 0

        const total = midterm + final + assignment
        const grade = calculateGrade(total)

        gradesMap[student.id] = {
          studentId: student.id,
          midterm,
          final,
          assignment,
          total,
          grade,
        }
      })

      setStudentGrades(gradesMap)
    }
  }, [selectedClass, selectedTerm, selectedSubject, students, user?.schoolId])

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

  const handleGradeChange = (studentId: string, type: "midterm" | "final" | "assignment", value: string) => {
    const numValue = Math.max(0, Math.min(100, Number(value) || 0))

    setStudentGrades((prev) => {
      const current = prev[studentId] || { studentId, midterm: 0, final: 0, assignment: 0, total: 0, grade: "F" }
      const updated = { ...current, [type]: numValue }
      updated.total = updated.midterm + updated.final + updated.assignment
      updated.grade = calculateGrade(updated.total)
      return { ...prev, [studentId]: updated }
    })
  }

  const handleSaveGrades = () => {
    console.log("[v0] Save Grades button clicked")
    console.log("[v0] Selected class:", selectedClass)
    console.log("[v0] Selected subject:", selectedSubject)
    console.log("[v0] Selected term:", selectedTerm)
    console.log("[v0] User schoolId:", user?.schoolId)
    console.log("[v0] User teacherId:", user?.teacherId)

    if (!selectedClass || !selectedSubject || !user?.schoolId || !user?.teacherId) {
      console.log("[v0] Validation failed - missing required fields")
      toast({
        title: "Qalad",
        description: "Fadlan dooro fasal iyo maado",
        variant: "destructive",
      })
      return
    }

    console.log("[v0] Validation passed, starting save process")
    setSaving(true)

    try {
      const storedGrades = JSON.parse(localStorage.getItem(`ikaabe_grades_${user.schoolId}`) || "[]")
      console.log("[v0] Loaded existing grades:", storedGrades.length)

      const today = new Date().toISOString().split("T")[0]

      const filteredGrades = storedGrades.filter(
        (g: any) => !(g.classId === selectedClass && g.term === selectedTerm && g.subject === selectedSubject),
      )
      console.log("[v0] Filtered out old grades, remaining:", filteredGrades.length)

      let addedCount = 0
      Object.values(studentGrades).forEach((studentGrade) => {
        if (studentGrade.midterm > 0) {
          filteredGrades.push({
            id: `grade-${Date.now()}-${studentGrade.studentId}-midterm`,
            studentId: studentGrade.studentId,
            classId: selectedClass,
            subject: selectedSubject,
            type: "midterm",
            score: studentGrade.midterm,
            maxScore: 100,
            term: selectedTerm,
            date: today,
            teacherId: user.teacherId,
          })
          addedCount++
        }

        if (studentGrade.final > 0) {
          filteredGrades.push({
            id: `grade-${Date.now()}-${studentGrade.studentId}-final`,
            studentId: studentGrade.studentId,
            classId: selectedClass,
            subject: selectedSubject,
            type: "final",
            score: studentGrade.final,
            maxScore: 100,
            term: selectedTerm,
            date: today,
            teacherId: user.teacherId,
          })
          addedCount++
        }

        if (studentGrade.assignment > 0) {
          filteredGrades.push({
            id: `grade-${Date.now()}-${studentGrade.studentId}-assignment`,
            studentId: studentGrade.studentId,
            classId: selectedClass,
            subject: selectedSubject,
            type: "assignment",
            score: studentGrade.assignment,
            maxScore: 100,
            term: selectedTerm,
            date: today,
            teacherId: user.teacherId,
          })
          addedCount++
        }
      })

      console.log("[v0] Added new grades:", addedCount)
      console.log("[v0] Total grades after adding:", filteredGrades.length)

      localStorage.setItem(`ikaabe_grades_${user.schoolId}`, JSON.stringify(filteredGrades))
      console.log("[v0] Grades saved to localStorage successfully")

      toast({
        title: (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-cyan-600" />
            <span className="font-semibold">Dhibcaha waa la gudbiyay!</span>
          </div>
        ) as any,
        description: (
          <div className="space-y-1 mt-2">
            <p className="font-medium">
              Waxaad gudbisay {students.filter((s) => s.classId === selectedClass).length} arday oo ka tirsan{" "}
              {selectedSubject} - {selectedTerm}
            </p>
            <p className="text-sm text-muted-foreground">
              Maamulaha dugsiga ayaa hadda arki kara dhibcaha aad soo gudbisay
            </p>
          </div>
        ) as any,
        duration: 6000,
        className: "border-cyan-500 bg-cyan-50",
      })

      console.log("[v0] Save process completed successfully")
    } catch (error) {
      console.error("[v0] Error saving grades:", error)
      toast({
        title: "Qalad",
        description: "Wax qalad ah ayaa dhacay. Fadlan isku day mar kale.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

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

  const classStudents = students.filter((s) => s.classId === selectedClass)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Save className="h-5 w-5" />
            {t("grades")}
          </CardTitle>
          <CardDescription>Geli oo maamul dhibcaha ardayda</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Class and Subject Selection */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Dooro Fasalka</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Dooro fasal" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacherClasses.map((classItem) => (
                      <SelectItem key={classItem.id} value={classItem.id}>
                        {classItem.name} - Grade {classItem.grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Dooro Maadada</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Dooro maado" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacherSubjects.length > 0 ? (
                      teacherSubjects.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>
                        Maado lama qoondeynin
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Dooro Xilliga</Label>
                <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                  <SelectTrigger>
                    <SelectValue placeholder="Dooro xilli" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Term 1">Xilli 1</SelectItem>
                    <SelectItem value="Term 2">Xilli 2</SelectItem>
                    <SelectItem value="Term 3">Xilli 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedClass && selectedSubject && (
              <Alert className="bg-cyan-50 border-cyan-200">
                <AlertDescription className="text-sm">
                  Marka aad buuxiso dhibcaha, riix batoonka "Kaydi Dhibcaha" si aad ugu gudbiso maamulaha dugsiga
                </AlertDescription>
              </Alert>
            )}

            {/* Grades Table */}
            {selectedClass && selectedSubject ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Ardayda ({classStudents.length})</h3>
                  <Button
                    size="lg"
                    onClick={handleSaveGrades}
                    disabled={saving}
                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white shadow-lg"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    {saving ? "Waa la kaydiyaa..." : "Kaydi Dhibcaha"}
                  </Button>
                </div>

                {classStudents.length > 0 ? (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-3 font-semibold">Magaca Ardayga</th>
                            <th className="text-center p-3 font-semibold">Dhexe (100)</th>
                            <th className="text-center p-3 font-semibold">Dhammaad (100)</th>
                            <th className="text-center p-3 font-semibold">Hawl (100)</th>
                            <th className="text-center p-3 font-semibold">Wadarta (300)</th>
                            <th className="text-center p-3 font-semibold">Heer</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classStudents.map((student, index) => {
                            const grade = studentGrades[student.id] || {
                              midterm: 0,
                              final: 0,
                              assignment: 0,
                              total: 0,
                              grade: "F",
                            }
                            return (
                              <tr key={student.id} className={index % 2 === 0 ? "bg-background" : "bg-muted/30"}>
                                <td className="p-3">
                                  <div>
                                    <p className="font-medium">{student.name}</p>
                                    <p className="text-xs text-muted-foreground">{student.email}</p>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={grade.midterm || ""}
                                    onChange={(e) => handleGradeChange(student.id, "midterm", e.target.value)}
                                    placeholder="0-100"
                                    className="w-20 mx-auto text-center"
                                  />
                                </td>
                                <td className="p-3">
                                  <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={grade.final || ""}
                                    onChange={(e) => handleGradeChange(student.id, "final", e.target.value)}
                                    placeholder="0-100"
                                    className="w-20 mx-auto text-center"
                                  />
                                </td>
                                <td className="p-3">
                                  <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={grade.assignment || ""}
                                    onChange={(e) => handleGradeChange(student.id, "assignment", e.target.value)}
                                    placeholder="0-100"
                                    className="w-20 mx-auto text-center"
                                  />
                                </td>
                                <td className="p-3 text-center">
                                  <span className="font-semibold">{grade.total}</span>
                                </td>
                                <td className="p-3 text-center">
                                  <Badge
                                    variant={
                                      grade.grade.startsWith("A")
                                        ? "default"
                                        : grade.grade.startsWith("B")
                                          ? "secondary"
                                          : grade.grade === "F"
                                            ? "destructive"
                                            : "outline"
                                    }
                                  >
                                    {grade.grade}
                                  </Badge>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">Arday kuma jiraan fasalkan</div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                {teacherClasses.length > 0
                  ? "Fadlan dooro fasal iyo maado si aad u geliso dhibcaha"
                  : "Fasal lama qoondeynin wali. La xiriir maamulaha dugsiga."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
