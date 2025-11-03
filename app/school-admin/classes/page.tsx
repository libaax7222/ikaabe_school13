"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BookOpen, Search, Plus, Users, GraduationCap } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface ClassItem {
  id: string
  schoolId: string
  name: string
  grade: string
  teacherId: string
  studentsCount: number
  schedule: string
}

export default function ClassesPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [viewDetailsDialog, setViewDetailsDialog] = useState(false)
  const [manageDialog, setManageDialog] = useState(false)
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null)
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: "",
    grade: "",
    teacherId: "",
    schedule: "",
  })
  const [editFormData, setEditFormData] = useState({
    name: "",
    grade: "",
    teacherId: "",
    schedule: "",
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
      const savedClasses = localStorage.getItem(`ikaabe_classes_${user.schoolId}`)
      if (savedClasses) {
        setClasses(JSON.parse(savedClasses))
      }
      const savedStudents = localStorage.getItem(`ikaabe_students_${user.schoolId}`)
      if (savedStudents) {
        setStudents(JSON.parse(savedStudents))
      }
      const savedTeachers = localStorage.getItem(`ikaabe_teachers_${user.schoolId}`)
      if (savedTeachers) {
        setTeachers(JSON.parse(savedTeachers))
      }
    }
  }, [user])

  const getStudentCount = (classId: string) => {
    return students.filter((s) => s.classId === classId && s.schoolId === user?.schoolId).length
  }

  const schoolClasses = classes.filter((c) => c.schoolId === user?.schoolId)
  const schoolTeachers = teachers.filter((t) => t.schoolId === user?.schoolId)

  const filteredClasses = schoolClasses.filter((classItem) =>
    classItem.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddClass = () => {
    if (!user?.schoolId) return

    const newClass: ClassItem = {
      id: `class-${Date.now()}`,
      schoolId: user.schoolId,
      name: formData.name,
      grade: formData.grade,
      teacherId: formData.teacherId,
      studentsCount: 0,
      schedule: formData.schedule,
    }

    const updatedClasses = [...classes, newClass]
    setClasses(updatedClasses)
    localStorage.setItem(`ikaabe_classes_${user.schoolId}`, JSON.stringify(updatedClasses))

    setFormData({
      name: "",
      grade: "",
      teacherId: "",
      schedule: "",
    })
    setIsDialogOpen(false)
  }

  const handleViewDetails = (classItem: ClassItem) => {
    setSelectedClass(classItem)
    setViewDetailsDialog(true)
  }

  const handleManage = (classItem: ClassItem) => {
    setSelectedClass(classItem)
    setEditFormData({
      name: classItem.name,
      grade: classItem.grade,
      teacherId: classItem.teacherId,
      schedule: classItem.schedule,
    })
    setManageDialog(true)
  }

  const handleSaveEdit = () => {
    if (!selectedClass || !user?.schoolId) return

    const updatedClasses = classes.map((c) =>
      c.id === selectedClass.id
        ? {
            ...c,
            name: editFormData.name,
            grade: editFormData.grade,
            teacherId: editFormData.teacherId,
            schedule: editFormData.schedule,
          }
        : c,
    )
    setClasses(updatedClasses)
    localStorage.setItem(`ikaabe_classes_${user.schoolId}`, JSON.stringify(updatedClasses))
    setManageDialog(false)
  }

  const handleDeleteClass = () => {
    if (!selectedClass || !user?.schoolId) return

    const updatedClasses = classes.filter((c) => c.id !== selectedClass.id)
    setClasses(updatedClasses)
    localStorage.setItem(`ikaabe_classes_${user.schoolId}`, JSON.stringify(updatedClasses))
    setManageDialog(false)
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t("classes")}</CardTitle>
              <CardDescription>Manage all classes in your school</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  {t("addClass")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{t("addClass")}</DialogTitle>
                  <DialogDescription>Add a new class to your school</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Class Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g., Class 5A"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade *</Label>
                      <Input
                        id="grade"
                        value={formData.grade}
                        onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                        placeholder="e.g., 5"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="teacher">Assign Teacher</Label>
                    <Select
                      value={formData.teacherId}
                      onValueChange={(value) => setFormData({ ...formData, teacherId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select teacher" />
                      </SelectTrigger>
                      <SelectContent>
                        {schoolTeachers.map((teacher) => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.name} - {teacher.subjects.join(", ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="schedule">Schedule</Label>
                    <Input
                      id="schedule"
                      value={formData.schedule}
                      onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                      placeholder="e.g., Mon-Fri, 8:00 AM - 2:00 PM"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddClass} disabled={!formData.name || !formData.grade}>
                    Add Class
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search classes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredClasses.map((classItem) => {
                const teacher = schoolTeachers.find((t) => t.id === classItem.teacherId)
                const studentCount = getStudentCount(classItem.id)
                return (
                  <Card key={classItem.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{classItem.name}</CardTitle>
                          <CardDescription>Grade {classItem.grade}</CardDescription>
                        </div>
                        <BookOpen className="h-8 w-8 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Teacher:</span>
                        <span className="font-medium">{teacher?.name || "Unassigned"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Students:</span>
                        <span className="font-medium">{studentCount}</span>
                      </div>
                      {classItem.schedule && (
                        <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                          {classItem.schedule}
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 bg-transparent"
                          onClick={() => handleViewDetails(classItem)}
                        >
                          View Details
                        </Button>
                        <Button size="sm" className="flex-1" onClick={() => handleManage(classItem)}>
                          Manage
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={viewDetailsDialog} onOpenChange={setViewDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Class Details</DialogTitle>
            <DialogDescription>View detailed information about this class</DialogDescription>
          </DialogHeader>
          {selectedClass && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Class Name</Label>
                  <p className="font-medium">{selectedClass.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Grade</Label>
                  <p className="font-medium">{selectedClass.grade}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Teacher</Label>
                <p className="font-medium">
                  {schoolTeachers.find((t) => t.id === selectedClass.teacherId)?.name || "Unassigned"}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">Schedule</Label>
                <p className="font-medium">{selectedClass.schedule || "Not set"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Total Students</Label>
                <p className="font-medium">{getStudentCount(selectedClass.id)}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Students in this class</Label>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                  {students
                    .filter((s) => s.classId === selectedClass.id)
                    .map((student) => (
                      <div key={student.id} className="flex items-center justify-between p-2 border rounded">
                        <span>{student.name}</span>
                        <span className="text-sm text-muted-foreground">{student.email}</span>
                      </div>
                    ))}
                  {students.filter((s) => s.classId === selectedClass.id).length === 0 && (
                    <p className="text-sm text-muted-foreground">No students in this class yet</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={manageDialog} onOpenChange={setManageDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage Class</DialogTitle>
            <DialogDescription>Edit class information and settings</DialogDescription>
          </DialogHeader>
          {selectedClass && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Class Name *</Label>
                  <Input
                    id="edit-name"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-grade">Grade *</Label>
                  <Input
                    id="edit-grade"
                    value={editFormData.grade}
                    onChange={(e) => setEditFormData({ ...editFormData, grade: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-teacher">Assign Teacher</Label>
                <Select
                  value={editFormData.teacherId}
                  onValueChange={(value) => setEditFormData({ ...editFormData, teacherId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {schoolTeachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.name} - {teacher.subjects.join(", ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-schedule">Schedule</Label>
                <Input
                  id="edit-schedule"
                  value={editFormData.schedule}
                  onChange={(e) => setEditFormData({ ...editFormData, schedule: e.target.value })}
                />
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="destructive" onClick={handleDeleteClass}>
                  Delete Class
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setManageDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveEdit}>Save Changes</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
