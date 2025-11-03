"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RefreshCw, Trash2, Calendar, School, Users, BookOpen, GraduationCap } from "lucide-react"
import { useRouter } from "next/navigation"

interface DeletedRecord {
  id: string
  name: string
  email?: string
  deleted_at: string
  deleted_by: string
  type: string
  school_id?: string
}

export default function RestorePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [deletedSchools, setDeletedSchools] = useState<DeletedRecord[]>([])
  const [deletedTeachers, setDeletedTeachers] = useState<DeletedRecord[]>([])
  const [deletedStudents, setDeletedStudents] = useState<DeletedRecord[]>([])
  const [deletedClasses, setDeletedClasses] = useState<DeletedRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user?.role !== "super_admin") {
      router.push("/login")
      return
    }
    loadDeletedRecords()
  }, [user, router])

  const loadDeletedRecords = async () => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/restore/list")
      const data = await response.json()

      if (response.ok) {
        setDeletedSchools(data.schools || [])
        setDeletedTeachers(data.teachers || [])
        setDeletedStudents(data.students || [])
        setDeletedClasses(data.classes || [])
      }
    } catch (error) {
      console.error("Error loading deleted records:", error)
    }

    setIsLoading(false)
  }

  const handleRestore = async (id: string, table: string) => {
    try {
      const response = await fetch("/api/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, table }),
      })

      if (response.ok) {
        alert("Record restored successfully!")
        loadDeletedRecords()
      } else {
        const data = await response.json()
        alert("Error restoring record: " + data.error)
      }
    } catch (error: any) {
      alert("Error restoring record: " + error.message)
    }
  }

  const handlePermanentDelete = async (id: string, table: string) => {
    if (!confirm("Are you sure you want to permanently delete this record? This action cannot be undone!")) {
      return
    }

    try {
      const response = await fetch("/api/restore", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, table }),
      })

      if (response.ok) {
        alert("Record permanently deleted!")
        loadDeletedRecords()
      } else {
        const data = await response.json()
        alert("Error deleting record: " + data.error)
      }
    } catch (error: any) {
      alert("Error deleting record: " + error.message)
    }
  }

  const getDaysRemaining = (deletedAt: string) => {
    const deleted = new Date(deletedAt)
    const now = new Date()
    const diffTime = 30 * 24 * 60 * 60 * 1000 - (now.getTime() - deleted.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  const RecordCard = ({
    record,
    table,
    icon: Icon,
  }: {
    record: DeletedRecord
    table: string
    icon: React.ElementType
  }) => {
    const daysRemaining = getDaysRemaining(record.deleted_at)

    return (
      <Card className="mb-4">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <Icon className="h-6 w-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{record.name}</h3>
                {record.email && <p className="text-sm text-gray-600 mb-2">{record.email}</p>}
                <div className="flex flex-wrap gap-2 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Deleted: {new Date(record.deleted_at).toLocaleDateString()}</span>
                  </div>
                  <Badge variant={daysRemaining > 7 ? "secondary" : "destructive"}>
                    {daysRemaining} days remaining
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleRestore(record.id, table)}
                className="text-green-600 border-green-600 hover:bg-green-50"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Soo Celi
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handlePermanentDelete(record.id, table)}
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Soo Celinta Xogta (Data Recovery)</h1>
        <p className="text-gray-600">
          Xogta la tirtiray waxaa lagu soo celin karaa 30 maalin gudahood. Ka dib 30 maalinta, xogta waxaa si joogto ah
          loo tirtiri doonaa.
        </p>
      </div>

      <Tabs defaultValue="schools" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="schools" className="flex items-center gap-2">
            <School className="h-4 w-4" />
            Dugsiyada ({deletedSchools.length})
          </TabsTrigger>
          <TabsTrigger value="teachers" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Macalimiinta ({deletedTeachers.length})
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Ardayda ({deletedStudents.length})
          </TabsTrigger>
          <TabsTrigger value="classes" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Fasallada ({deletedClasses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schools">
          {deletedSchools.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <School className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Ma jiraan dugsiyada la tirtiray</p>
              </CardContent>
            </Card>
          ) : (
            deletedSchools.map((school) => <RecordCard key={school.id} record={school} table="schools" icon={School} />)
          )}
        </TabsContent>

        <TabsContent value="teachers">
          {deletedTeachers.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Ma jiraan macalimiinta la tirtiray</p>
              </CardContent>
            </Card>
          ) : (
            deletedTeachers.map((teacher) => (
              <RecordCard key={teacher.id} record={teacher} table="teachers" icon={Users} />
            ))
          )}
        </TabsContent>

        <TabsContent value="students">
          {deletedStudents.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Ma jiraan ardayda la tirtiray</p>
              </CardContent>
            </Card>
          ) : (
            deletedStudents.map((student) => (
              <RecordCard key={student.id} record={student} table="students" icon={GraduationCap} />
            ))
          )}
        </TabsContent>

        <TabsContent value="classes">
          {deletedClasses.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Ma jiraan fasallada la tirtiray</p>
              </CardContent>
            </Card>
          ) : (
            deletedClasses.map((cls) => <RecordCard key={cls.id} record={cls} table="classes" icon={BookOpen} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
