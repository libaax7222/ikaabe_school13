"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Users, Search, Mail, MessageSquare, Phone } from "lucide-react"
import type { Parent, Student } from "@/lib/types"

export default function ParentsPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [parents, setParents] = useState<Parent[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false)
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null)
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
    const savedParents = localStorage.getItem("ikaabe_parents")
    if (savedParents) {
      setParents(JSON.parse(savedParents))
    }

    const savedStudents = localStorage.getItem("ikaabe_students")
    if (savedStudents) {
      setStudents(JSON.parse(savedStudents))
    }
  }, [])

  if (isLoading || !user || user.role !== "school_admin") {
    return null
  }

  const schoolParents = parents.filter((p) => p.schoolId === user.schoolId)
  const filteredParents = schoolParents.filter(
    (parent) =>
      parent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parent.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const getParentChildren = (parentId: string) => {
    return students.filter((s) => s.parentId === parentId)
  }

  const handleSendMessage = (parent: Parent) => {
    setSelectedParent(parent)
    setIsMessageDialogOpen(true)
  }

  const handleSubmitMessage = () => {
    if (!selectedParent) return

    const message = {
      id: `msg-${Date.now()}`,
      schoolId: user.schoolId!,
      parentId: selectedParent.id,
      studentId: selectedParent.studentIds[0] || "",
      subject: messageData.subject,
      content: messageData.content,
      type: "general" as const,
      sentBy: user.id,
      sentAt: new Date().toISOString(),
      read: false,
    }

    const savedMessages = localStorage.getItem("ikaabe_parent_messages")
    const messages = savedMessages ? JSON.parse(savedMessages) : []
    messages.push(message)
    localStorage.setItem("ikaabe_parent_messages", JSON.stringify(messages))

    setMessageData({ subject: "", content: "" })
    setIsMessageDialogOpen(false)
    setSelectedParent(null)
    alert("Message sent successfully!")
  }

  const handleSendToAll = () => {
    const subject = prompt("Enter message subject:")
    if (!subject) return

    const content = prompt("Enter message content:")
    if (!content) return

    schoolParents.forEach((parent) => {
      const message = {
        id: `msg-${Date.now()}-${parent.id}`,
        schoolId: user.schoolId!,
        parentId: parent.id,
        studentId: parent.studentIds[0] || "",
        subject,
        content,
        type: "general" as const,
        sentBy: user.id,
        sentAt: new Date().toISOString(),
        read: false,
      }

      const savedMessages = localStorage.getItem("ikaabe_parent_messages")
      const messages = savedMessages ? JSON.parse(savedMessages) : []
      messages.push(message)
      localStorage.setItem("ikaabe_parent_messages", JSON.stringify(messages))
    })

    alert(`Message sent to ${schoolParents.length} parents!`)
  }

  const handleWhatsApp = (phone: string, parentName: string) => {
    const message = encodeURIComponent(`Assalamu Alaikum ${parentName}, `)
    window.open(`https://wa.me/${phone.replace(/\D/g, "")}?text=${message}`, "_blank")
  }

  const handleSMS = (phone: string) => {
    window.open(`sms:${phone}`, "_blank")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t("parents")}</CardTitle>
              <CardDescription>Waalidinta maamul oo fariin u dir (Manage parents and send messages)</CardDescription>
            </div>
            <Button onClick={handleSendToAll} className="gap-2">
              <Mail className="h-4 w-4" />
              {t("sendToAllParents")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Raadi waalidinta... (Search parents...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="space-y-3">
              {filteredParents.length > 0 ? (
                filteredParents.map((parent) => {
                  const children = getParentChildren(parent.id)
                  return (
                    <div
                      key={parent.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{parent.name}</h3>
                            <Badge variant="outline">{t(parent.relationship)}</Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1 font-medium text-foreground">
                              <Phone className="h-3 w-3" />
                              {parent.phone}
                            </div>
                            <div>{parent.email}</div>
                            <div>
                              {children.length} {children.length === 1 ? "child" : "children"}:{" "}
                              {children.map((c) => c.name).join(", ")}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleWhatsApp(parent.phone, parent.name)}
                          className="gap-2"
                        >
                          <MessageSquare className="h-4 w-4" />
                          WhatsApp
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleSMS(parent.phone)} className="gap-2">
                          <Phone className="h-4 w-4" />
                          SMS
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleSendMessage(parent)}>
                          <Mail className="h-4 w-4 mr-2" />
                          Email
                        </Button>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p className="mb-2">Waalidiinta lama helin (No parents found)</p>
                  <p className="text-sm">
                    Waalidinta si toos ah ayay u abuurmaan marka ardayda la diwaan galiyo (Parents are automatically
                    created when students are registered)
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
