"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { SuperAdminNav } from "@/components/super-admin-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { mockMessages } from "@/lib/mock-data"
import { Mail, Send, AlertCircle, CheckCircle, Clock } from "lucide-react"

export default function MessagesPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "super_admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "super_admin") {
    return null
  }

  const unreadMessages = mockMessages.filter((m) => m.status === "unread")
  const readMessages = mockMessages.filter((m) => m.status === "read")
  const highPriorityMessages = mockMessages.filter((m) => m.priority === "high")

  const selectedMsg = mockMessages.find((m) => m.id === selectedMessage)

  const handleSendReply = () => {
    // In a real app, this would send the reply to the backend
    console.log("Sending reply:", replyText)
    setReplyText("")
    setSelectedMessage(null)
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "normal":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "low":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return null
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            High Priority
          </Badge>
        )
      case "normal":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Normal
          </Badge>
        )
      case "low":
        return (
          <Badge variant="outline" className="gap-1">
            <CheckCircle className="h-3 w-3" />
            Low Priority
          </Badge>
        )
      default:
        return null
    }
  }

  return (
    <DashboardLayout title="Messages">
      <SuperAdminNav />

      <div className="space-y-8 mt-8">
        {/* Message Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unreadMessages.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highPriorityMessages.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Urgent messages</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
              <Send className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockMessages.length}</div>
              <p className="text-xs text-muted-foreground mt-1">All time</p>
            </CardContent>
          </Card>
        </div>

        {/* Message Detail View */}
        {selectedMsg && (
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle>{selectedMsg.subject}</CardTitle>
                  <CardDescription>From: {selectedMsg.fromSchoolName}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {getPriorityBadge(selectedMsg.priority)}
                  <Button variant="ghost" size="sm" onClick={() => setSelectedMessage(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm whitespace-pre-wrap">{selectedMsg.message}</p>
                <p className="text-xs text-muted-foreground mt-3">
                  Sent: {new Date(selectedMsg.createdAt).toLocaleString()}
                </p>
              </div>

              {selectedMsg.reply && (
                <div className="p-4 bg-primary/5 border-l-4 border-primary rounded-lg">
                  <p className="text-sm font-medium mb-2">Your Reply:</p>
                  <p className="text-sm whitespace-pre-wrap">{selectedMsg.reply}</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    Replied: {selectedMsg.repliedAt && new Date(selectedMsg.repliedAt).toLocaleString()}
                  </p>
                </div>
              )}

              {!selectedMsg.reply && (
                <div className="space-y-3">
                  <label className="text-sm font-medium">Send Reply</label>
                  <Textarea
                    placeholder="Type your reply here..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={5}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setSelectedMessage(null)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSendReply} disabled={!replyText.trim()} className="gap-2">
                      <Send className="h-4 w-4" />
                      Send Reply
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Unread Messages */}
        {!selectedMessage && unreadMessages.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Unread Messages</CardTitle>
                  <CardDescription>Messages requiring your attention</CardDescription>
                </div>
                <Badge variant="destructive">{unreadMessages.length} new</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {unreadMessages.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => setSelectedMessage(message.id)}
                  >
                    <div className="flex items-start gap-4 flex-1">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Mail className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold truncate">{message.subject}</p>
                          {getPriorityIcon(message.priority)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{message.fromSchoolName}</p>
                        <p className="text-sm line-clamp-2">{message.message}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-4">
                      <Badge variant="default">New</Badge>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Read Messages */}
        {!selectedMessage && readMessages.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Read Messages</CardTitle>
                  <CardDescription>Previously viewed messages</CardDescription>
                </div>
                <Badge variant="secondary">{readMessages.length} messages</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {readMessages.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors opacity-75"
                    onClick={() => setSelectedMessage(message.id)}
                  >
                    <div className="flex items-start gap-4 flex-1">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <Mail className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold truncate">{message.subject}</p>
                          {getPriorityIcon(message.priority)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{message.fromSchoolName}</p>
                        <p className="text-sm line-clamp-2">{message.message}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-4">
                      {message.reply ? (
                        <Badge variant="outline" className="border-green-600 text-green-600">
                          Replied
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Read</Badge>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
