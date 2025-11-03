"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Library, Search, Plus, MoreVertical, Loader2 } from "lucide-react"
import type { Subject, Teacher } from "@/lib/types"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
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
import { Checkbox } from "@/components/ui/checkbox"

export default function SubjectsPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [viewDetailsDialog, setViewDetailsDialog] = useState(false)
  const [editDialog, setEditDialog] = useState(false)
  const [assignTeachersDialog, setAssignTeachersDialog] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [dataLoaded, setDataLoaded] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    grade: "",
  })
  const [editFormData, setEditFormData] = useState({
    name: "",
    code: "",
    description: "",
    grade: "",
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
      const savedSubjects = localStorage.getItem(`ikaabe_subjects_${user.schoolId}`)
      const savedTeachers = localStorage.getItem(`ikaabe_teachers_${user.schoolId}`)

      setSubjects(savedSubjects ? JSON.parse(savedSubjects) : [])
      setTeachers(savedTeachers ? JSON.parse(savedTeachers) : [])
      setDataLoaded(true)
    }
  }, [user?.schoolId])

  if (isLoading || !user || user.role !== "school_admin" || !dataLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const schoolSubjects = subjects.filter((s) => s.schoolId === user.schoolId)
  const schoolTeachers = teachers.filter((t) => t.schoolId === user.schoolId)

  const filteredSubjects = schoolSubjects.filter(
    (subject) =>
      subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subject.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (subject.description && subject.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleAddSubject = () => {
    const newSubject: Subject = {
      id: `subject-${Date.now()}`,
      schoolId: user.schoolId!,
      name: formData.name,
      code: formData.code.toUpperCase(),
      description: formData.description,
      grade: formData.grade,
      teacherIds: [],
      status: "active",
      createdAt: new Date().toISOString(),
    }

    const updatedSubjects = [...subjects, newSubject]
    setSubjects(updatedSubjects)
    localStorage.setItem(`ikaabe_subjects_${user.schoolId}`, JSON.stringify(updatedSubjects))

    setFormData({
      name: "",
      code: "",
      description: "",
      grade: "",
    })
    setIsDialogOpen(false)
  }

  const handleDeleteSubject = (subjectId: string) => {
    const updatedSubjects = subjects.filter((s) => s.id !== subjectId)
    setSubjects(updatedSubjects)
    localStorage.setItem(`ikaabe_subjects_${user.schoolId}`, JSON.stringify(updatedSubjects))
  }

  const handleToggleStatus = (subjectId: string) => {
    const updatedSubjects = subjects.map((s) =>
      s.id === subjectId ? { ...s, status: s.status === "active" ? ("inactive" as const) : ("active" as const) } : s,
    )
    setSubjects(updatedSubjects)
    localStorage.setItem(`ikaabe_subjects_${user.schoolId}`, JSON.stringify(updatedSubjects))
  }

  const handleViewDetails = (subject: Subject) => {
    setSelectedSubject(subject)
    setViewDetailsDialog(true)
  }

  const handleEditSubject = (subject: Subject) => {
    setSelectedSubject(subject)
    setEditFormData({
      name: subject.name,
      code: subject.code,
      description: subject.description || "",
      grade: subject.grade || "",
    })
    setEditDialog(true)
  }

  const handleSaveEdit = () => {
    if (!selectedSubject) return

    const updatedSubjects = subjects.map((s) =>
      s.id === selectedSubject.id
        ? {
            ...s,
            name: editFormData.name,
            code: editFormData.code,
            description: editFormData.description,
            grade: editFormData.grade,
          }
        : s,
    )
    setSubjects(updatedSubjects)
    localStorage.setItem(`ikaabe_subjects_${user.schoolId}`, JSON.stringify(updatedSubjects))
    setEditDialog(false)
    setSelectedSubject(null)
  }

  const handleAssignTeachers = (subject: Subject) => {
    setSelectedSubject(subject)
    setAssignTeachersDialog(true)
  }

  const handleToggleTeacher = (teacherId: string) => {
    if (!selectedSubject) return

    const updatedSubjects = subjects.map((s) => {
      if (s.id === selectedSubject.id) {
        const teacherIds = s.teacherIds.includes(teacherId)
          ? s.teacherIds.filter((id) => id !== teacherId)
          : [...s.teacherIds, teacherId]
        return { ...s, teacherIds }
      }
      return s
    })

    setSubjects(updatedSubjects)
    localStorage.setItem(`ikaabe_subjects_${user.schoolId}`, JSON.stringify(updatedSubjects))
    setSelectedSubject(updatedSubjects.find((s) => s.id === selectedSubject.id) || null)
  }

  return (
    <div className="space-y-6 mt-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t("subjects")}</CardTitle>
              <CardDescription>Manage all subjects offered in your school</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Subject
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Subject</DialogTitle>
                  <DialogDescription>Add a new subject to your school curriculum</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Subject Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Mathematics"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="code">Subject Code</Label>
                      <Input
                        id="code"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        placeholder="e.g., MATH101"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade Level</Label>
                      <Select
                        value={formData.grade}
                        onValueChange={(value) => setFormData({ ...formData, grade: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Grades</SelectItem>
                          <SelectItem value="1">Grade 1</SelectItem>
                          <SelectItem value="2">Grade 2</SelectItem>
                          <SelectItem value="3">Grade 3</SelectItem>
                          <SelectItem value="4">Grade 4</SelectItem>
                          <SelectItem value="5">Grade 5</SelectItem>
                          <SelectItem value="6">Grade 6</SelectItem>
                          <SelectItem value="7">Grade 7</SelectItem>
                          <SelectItem value="8">Grade 8</SelectItem>
                          <SelectItem value="9">Grade 9</SelectItem>
                          <SelectItem value="10">Grade 10</SelectItem>
                          <SelectItem value="11">Grade 11</SelectItem>
                          <SelectItem value="12">Grade 12</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of the subject"
                      rows={3}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddSubject} disabled={!formData.name}>
                    Add Subject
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
                placeholder="Search subjects by name, code, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="space-y-3">
              {filteredSubjects.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Library className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No subjects found. Add your first subject to get started.</p>
                </div>
              ) : (
                filteredSubjects.map((subject) => {
                  const assignedTeachers = schoolTeachers.filter((t) => subject.teacherIds.includes(t.id))
                  return (
                    <div
                      key={subject.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Library className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{subject.name}</h3>
                            <Badge variant={subject.status === "active" ? "default" : "secondary"}>
                              {subject.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium text-foreground">{subject.code}</span>
                            </div>
                            <div className="hidden md:block">
                              {subject.grade ? `Grade ${subject.grade}` : "All Grades"}
                            </div>
                            <div className="hidden md:block">
                              {assignedTeachers.length > 0
                                ? `${assignedTeachers.length} ${assignedTeachers.length === 1 ? "teacher" : "teachers"}`
                                : "No teachers assigned"}
                            </div>
                            <div className="hidden lg:block truncate">{subject.description || "No description"}</div>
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
                          <DropdownMenuItem onClick={() => handleViewDetails(subject)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditSubject(subject)}>Edit Subject</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleAssignTeachers(subject)}>
                            Assign Teachers
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(subject.id)}>
                            {subject.status === "active" ? "Deactivate" : "Activate"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteSubject(subject.id)}
                          >
                            Delete Subject
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schoolSubjects.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schoolSubjects.filter((s) => s.status === "active").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unassigned Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schoolSubjects.filter((s) => s.teacherIds.length === 0).length}</div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={viewDetailsDialog} onOpenChange={setViewDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Subject Details</DialogTitle>
            <DialogDescription>View detailed information about this subject</DialogDescription>
          </DialogHeader>
          {selectedSubject && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Subject Name</Label>
                <p className="font-medium">{selectedSubject.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Subject Code</Label>
                  <p className="font-medium">{selectedSubject.code}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Grade Level</Label>
                  <p className="font-medium">
                    {selectedSubject.grade ? `Grade ${selectedSubject.grade}` : "All Grades"}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="font-medium">{selectedSubject.description || "No description provided"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <Badge variant={selectedSubject.status === "active" ? "default" : "secondary"}>
                    {selectedSubject.status}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Assigned Teachers</Label>
                <div className="mt-2 space-y-2">
                  {selectedSubject.teacherIds.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No teachers assigned</p>
                  ) : (
                    schoolTeachers
                      .filter((t) => selectedSubject.teacherIds.includes(t.id))
                      .map((teacher) => (
                        <div key={teacher.id} className="flex items-center gap-2 p-2 border rounded">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium">{teacher.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium text-sm">{teacher.name}</p>
                            <p className="text-xs text-muted-foreground">{teacher.email}</p>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Subject</DialogTitle>
            <DialogDescription>Update subject information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Subject Name *</Label>
              <Input
                id="edit-name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-code">Subject Code</Label>
                <Input
                  id="edit-code"
                  value={editFormData.code}
                  onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-grade">Grade Level</Label>
                <Select
                  value={editFormData.grade}
                  onValueChange={(value) => setEditFormData({ ...editFormData, grade: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Grades</SelectItem>
                    <SelectItem value="1">Grade 1</SelectItem>
                    <SelectItem value="2">Grade 2</SelectItem>
                    <SelectItem value="3">Grade 3</SelectItem>
                    <SelectItem value="4">Grade 4</SelectItem>
                    <SelectItem value="5">Grade 5</SelectItem>
                    <SelectItem value="6">Grade 6</SelectItem>
                    <SelectItem value="7">Grade 7</SelectItem>
                    <SelectItem value="8">Grade 8</SelectItem>
                    <SelectItem value="9">Grade 9</SelectItem>
                    <SelectItem value="10">Grade 10</SelectItem>
                    <SelectItem value="11">Grade 11</SelectItem>
                    <SelectItem value="12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={!editFormData.name}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={assignTeachersDialog} onOpenChange={setAssignTeachersDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Assign Teachers</DialogTitle>
            <DialogDescription>Select teachers to assign to this subject</DialogDescription>
          </DialogHeader>
          {selectedSubject && (
            <div className="space-y-4">
              <div className="border rounded-lg p-3 bg-muted/50">
                <p className="font-medium">{selectedSubject.name}</p>
                <p className="text-sm text-muted-foreground">{selectedSubject.code}</p>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {schoolTeachers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No teachers available</p>
                ) : (
                  schoolTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={selectedSubject.teacherIds.includes(teacher.id)}
                        onCheckedChange={() => handleToggleTeacher(teacher.id)}
                      />
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="font-medium">{teacher.name.charAt(0)}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{teacher.name}</p>
                        <p className="text-sm text-muted-foreground">{teacher.email}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setAssignTeachersDialog(false)}>Done</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
