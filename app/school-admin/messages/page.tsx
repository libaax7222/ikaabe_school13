"use client"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { MessageSquare, Plus, Users, Send, Search, User } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  chatId: string
  senderId: string
  senderName: string
  senderRole: string
  content: string
  timestamp: number
}

interface Chat {
  id: string
  name: string
  type: "group" | "private"
  participants: string[]
  participantNames: string[]
  schoolId: string
  createdBy: string
  lastMessage?: Message
}

export default function SchoolAdminMessagesPage() {
  const { user } = useAuth()
  const [chats, setChats] = useState<Chat[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateGroupDialog, setShowCreateGroupDialog] = useState(false)
  const [showNewPrivateChatDialog, setShowNewPrivateChatDialog] = useState(false)
  const [groupName, setGroupName] = useState("")
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [selectedTeacherForPrivateChat, setSelectedTeacherForPrivateChat] = useState<string>("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const previousMessageCountRef = useRef<number>(0)

  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = "sine"

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.error("Error playing notification sound:", error)
    }
  }

  useEffect(() => {
    if (!user?.schoolId) return

    const loadedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${user.schoolId}`) || "[]")
    setTeachers(loadedTeachers)
    console.log("[v0] Messages - Loaded teachers:", loadedTeachers.length)

    // Load chats
    loadChats()

    // Load messages
    loadMessages()

    // Set up polling for new messages
    const interval = setInterval(() => {
      loadMessages()
    }, 3000)

    return () => clearInterval(interval)
  }, [user?.schoolId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const loadChats = () => {
    const chatsData = localStorage.getItem("ikaabe_chats")
    if (chatsData) {
      const allChats = JSON.parse(chatsData)
      const userChats = allChats.filter(
        (chat: Chat) => chat.schoolId === user?.schoolId && chat.participants.includes(user?.id || ""),
      )
      setChats(userChats)
    }
  }

  const loadMessages = () => {
    const messagesData = localStorage.getItem("ikaabe_messages")
    if (messagesData) {
      const allMessages = JSON.parse(messagesData)

      if (selectedChat) {
        const chatMessages = allMessages.filter((msg: Message) => msg.chatId === selectedChat.id)
        const newMessageCount = chatMessages.length

        if (previousMessageCountRef.current > 0 && newMessageCount > previousMessageCountRef.current) {
          const latestMessage = chatMessages[chatMessages.length - 1]
          if (latestMessage && latestMessage.senderId !== user?.id) {
            playNotificationSound()
          }
        }

        previousMessageCountRef.current = newMessageCount
      }

      setMessages(allMessages)
    }
  }

  useEffect(() => {
    console.log("[v0] Group name changed:", groupName)
    console.log("[v0] Group name trimmed:", groupName.trim())
    console.log("[v0] Group name is empty:", !groupName.trim())
  }, [groupName])

  useEffect(() => {
    console.log("[v0] Selected teachers changed:", selectedTeachers)
    console.log("[v0] Selected teachers count:", selectedTeachers.length)
    console.log("[v0] No teachers selected:", selectedTeachers.length === 0)
  }, [selectedTeachers])

  useEffect(() => {
    const isButtonDisabled = !groupName.trim() || selectedTeachers.length === 0
    console.log("[v0] Create Group button disabled:", isButtonDisabled)
    console.log("[v0] Reason - Empty group name:", !groupName.trim())
    console.log("[v0] Reason - No teachers selected:", selectedTeachers.length === 0)
  }, [groupName, selectedTeachers])

  const handleCreateGroup = () => {
    console.log("[v0] ========== handleCreateGroup CALLED ==========")
    console.log("[v0] Group name:", groupName)
    console.log("[v0] Selected teachers:", selectedTeachers)
    console.log("[v0] Teachers count:", selectedTeachers.length)

    if (!groupName.trim() || selectedTeachers.length === 0) {
      console.log("[v0] Validation failed - groupName or selectedTeachers empty")
      return
    }

    console.log("[v0] Creating new group...")
    const newChat: Chat = {
      id: Date.now().toString(),
      name: groupName,
      type: "group",
      participants: [user?.id || "", ...selectedTeachers],
      participantNames: [
        user?.name || "",
        ...selectedTeachers.map((id) => teachers.find((t) => t.id === id)?.name || ""),
      ],
      schoolId: user?.schoolId || "",
      createdBy: user?.id || "",
    }

    console.log("[v0] New chat object:", newChat)

    const chatsData = localStorage.getItem("ikaabe_chats")
    const existingChats = chatsData ? JSON.parse(chatsData) : []
    localStorage.setItem("ikaabe_chats", JSON.stringify([...existingChats, newChat]))

    console.log("[v0] Group saved to localStorage")

    setChats([...chats, newChat])
    setGroupName("")
    setSelectedTeachers([])
    setShowCreateGroupDialog(false)

    console.log("[v0] Group created successfully!")
  }

  const handleCreatePrivateChat = () => {
    if (!selectedTeacherForPrivateChat) return

    const existingChat = chats.find(
      (chat) =>
        chat.type === "private" &&
        chat.participants.includes(user?.id || "") &&
        chat.participants.includes(selectedTeacherForPrivateChat),
    )

    if (existingChat) {
      setSelectedChat(existingChat)
      setShowNewPrivateChatDialog(false)
      return
    }

    const teacher = teachers.find((t) => t.id === selectedTeacherForPrivateChat)
    const newChat: Chat = {
      id: Date.now().toString(),
      name: teacher?.name || "Private Chat",
      type: "private",
      participants: [user?.id || "", selectedTeacherForPrivateChat],
      participantNames: [user?.name || "", teacher?.name || ""],
      schoolId: user?.schoolId || "",
      createdBy: user?.id || "",
    }

    const chatsData = localStorage.getItem("ikaabe_chats")
    const existingChats = chatsData ? JSON.parse(chatsData) : []
    localStorage.setItem("ikaabe_chats", JSON.stringify([...existingChats, newChat]))

    setChats([...chats, newChat])
    setSelectedChat(newChat)
    setSelectedTeacherForPrivateChat("")
    setShowNewPrivateChatDialog(false)
  }

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat) return

    const message: Message = {
      id: Date.now().toString(),
      chatId: selectedChat.id,
      senderId: user?.id || "",
      senderName: user?.name || "",
      senderRole: user?.role || "",
      content: newMessage,
      timestamp: Date.now(),
    }

    const messagesData = localStorage.getItem("ikaabe_messages")
    const existingMessages = messagesData ? JSON.parse(messagesData) : []
    localStorage.setItem("ikaabe_messages", JSON.stringify([...existingMessages, message]))

    setMessages([...messages, message])
    setNewMessage("")
  }

  const filteredChats = chats.filter((chat) => chat.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const chatMessages = selectedChat ? messages.filter((msg) => msg.chatId === selectedChat.id) : []

  const handleSelectAllTeachers = () => {
    console.log("[v0] handleSelectAllTeachers called")
    if (selectedTeachers.length === teachers.length) {
      console.log("[v0] Deselecting all teachers")
      setSelectedTeachers([])
    } else {
      console.log("[v0] Selecting all teachers")
      setSelectedTeachers(teachers.map((t) => t.id))
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: "#1b7f3d" }}>
            Messages
          </h1>
          <p className="text-gray-600">Isgaarsiinta macalimiinta iyo maamulaha</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowNewPrivateChatDialog(true)}
            variant="outline"
            className="gap-2"
            style={{ borderColor: "#1b7f3d", color: "#1b7f3d" }}
          >
            <User className="h-4 w-4" />
            Sheeko Gaar ah
          </Button>
          <Button
            onClick={() => setShowCreateGroupDialog(true)}
            className="gap-2"
            style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
          >
            <Plus className="h-4 w-4" />
            Samee Koox
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Chats List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Sheekooyin</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Raadi sheeko..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y max-h-[calc(100vh-350px)] overflow-y-auto">
              {filteredChats.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>Weli ma jiraan sheekooyin</p>
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setSelectedChat(chat)}
                    className={cn(
                      "w-full p-4 text-left hover:bg-gray-50 transition-colors",
                      selectedChat?.id === chat.id && "bg-green-50",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar>
                        <AvatarFallback
                          style={{
                            background: chat.type === "group" ? "#1b7f3d" : "#f39c12",
                            color: "white",
                          }}
                        >
                          {chat.type === "group" ? <Users className="h-4 w-4" /> : chat.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold text-sm truncate">{chat.name}</p>
                          {chat.type === "group" && (
                            <Badge variant="secondary" className="text-xs">
                              Koox
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 truncate">{chat.participantNames.length} xubnood</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Chat Messages */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedChat ? (
            <>
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback
                      style={{
                        background: selectedChat.type === "group" ? "#1b7f3d" : "#f39c12",
                        color: "white",
                      }}
                    >
                      {selectedChat.type === "group" ? (
                        <Users className="h-4 w-4" />
                      ) : (
                        selectedChat.name.charAt(0).toUpperCase()
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{selectedChat.name}</CardTitle>
                    <p className="text-sm text-gray-500">
                      {selectedChat.type === "group"
                        ? `${selectedChat.participantNames.length} xubnood`
                        : "Sheeko gaar ah"}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>Weli ma jiraan fariimaha</p>
                      <p className="text-sm">Bilow sheekada adigoo diraya fariinta ugu horeeysa</p>
                    </div>
                  </div>
                ) : (
                  chatMessages.map((msg) => {
                    const isOwnMessage = msg.senderId === user?.id
                    return (
                      <div key={msg.id} className={cn("flex", isOwnMessage ? "justify-end" : "justify-start")}>
                        <div className={cn("max-w-[70%]", isOwnMessage ? "items-end" : "items-start")}>
                          {!isOwnMessage && (
                            <p className="text-xs text-gray-500 mb-1 px-3">
                              {msg.senderName} ({msg.senderRole === "school_admin" ? "Admin" : "Macalin"})
                            </p>
                          )}
                          <div
                            className={cn(
                              "rounded-lg px-4 py-2",
                              isOwnMessage ? "bg-green-600 text-white" : "bg-gray-100 text-gray-900",
                            )}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            <p className={cn("text-xs mt-1", isOwnMessage ? "text-green-100" : "text-gray-500")}>
                              {new Date(msg.timestamp).toLocaleTimeString("so-SO", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </CardContent>
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Qor fariintaada..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                    className="min-h-[60px] resize-none"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="self-end"
                    style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Dooro sheeko si aad u aragto fariimaha</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Create Group Dialog */}
      <Dialog open={showCreateGroupDialog} onOpenChange={setShowCreateGroupDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Samee Koox Cusub</DialogTitle>
            <DialogDescription>Samee koox si aad ula wadaagto macalimiinta xogta</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="groupName">Magaca Kooxda</Label>
              <Input
                id="groupName"
                placeholder="Tusaale: Macalimiinta Fasalka 1aad"
                value={groupName}
                onChange={(e) => {
                  console.log("[v0] Group name input changed:", e.target.value)
                  setGroupName(e.target.value)
                }}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>
                  Dooro Macalimiinta ({selectedTeachers.length}/{teachers.length})
                </Label>
                {teachers.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAllTeachers}
                    className="h-8 text-xs bg-transparent"
                    style={{ borderColor: "#1b7f3d", color: "#1b7f3d" }}
                  >
                    {selectedTeachers.length === teachers.length ? "Ka Saar Dhammaan" : "Dooro Dhammaan"}
                  </Button>
                )}
              </div>
              <div className="border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2">
                {teachers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">Weli ma jiraan macalimiin</p>
                    <p className="text-xs mt-1">Ku dar macalimiin ka hor inta aadan samayn koox</p>
                  </div>
                ) : (
                  teachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Checkbox
                        id={teacher.id}
                        checked={selectedTeachers.includes(teacher.id)}
                        onCheckedChange={(checked) => {
                          console.log("[v0] Checkbox changed for teacher:", teacher.name, "checked:", checked)
                          if (checked) {
                            setSelectedTeachers([...selectedTeachers, teacher.id])
                          } else {
                            setSelectedTeachers(selectedTeachers.filter((id) => id !== teacher.id))
                          }
                        }}
                      />
                      <Avatar className="h-8 w-8">
                        <AvatarFallback style={{ background: "#f39c12", color: "white", fontSize: "12px" }}>
                          {teacher.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <label htmlFor={teacher.id} className="text-sm cursor-pointer flex-1">
                        <p className="font-medium">{teacher.name}</p>
                        {teacher.email && <p className="text-xs text-gray-500">{teacher.email}</p>}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateGroupDialog(false)}>
              Ka Noqo
            </Button>
            <Button
              onClick={() => {
                console.log("[v0] Create Group button clicked!")
                handleCreateGroup()
              }}
              disabled={!groupName.trim() || selectedTeachers.length === 0}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
            >
              Samee Kooxda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Private Chat Dialog */}
      <Dialog open={showNewPrivateChatDialog} onOpenChange={setShowNewPrivateChatDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sheeko Gaar ah</DialogTitle>
            <DialogDescription>Dooro macalin si aad ula hadashid si gaar ah</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Dooro Macalin</Label>
              <div className="border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2">
                {teachers.map((teacher) => (
                  <button
                    key={teacher.id}
                    onClick={() => setSelectedTeacherForPrivateChat(teacher.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors",
                      selectedTeacherForPrivateChat === teacher.id && "bg-green-50 border-2 border-green-500",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback style={{ background: "#f39c12", color: "white" }}>
                          {teacher.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{teacher.name}</p>
                        <p className="text-xs text-gray-500">{teacher.email}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewPrivateChatDialog(false)}>
              Ka Noqo
            </Button>
            <Button
              onClick={handleCreatePrivateChat}
              disabled={!selectedTeacherForPrivateChat}
              style={{ background: "linear-gradient(to right, #1b7f3d, #156330)" }}
            >
              Bilow Sheekada
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
