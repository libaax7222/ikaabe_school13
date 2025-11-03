"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { MessageCircle, Send, Clock, CheckCircle, Plus, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { School, Student, Teacher, Parent, SMSQueue, SMSLog, SMSRequest } from "@/lib/types"

export default function SchoolSMSPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [school, setSchool] = useState<School | null>(null)
  const [smsBalance, setSmsBalance] = useState(0)
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [parents, setParents] = useState<Parent[]>([])
  const [queue, setQueue] = useState<SMSQueue[]>([])
  const [logs, setLogs] = useState<SMSLog[]>([])
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [showRequestDialog, setShowRequestDialog] = useState(false)
  const [sendForm, setSendForm] = useState({
    recipientType: "parent" as "parent" | "teacher" | "custom",
    message: "",
    selectedRecipients: [] as string[],
  })
  const [requestForm, setRequestForm] = useState({
    amount: "",
    reason: "",
  })

  useEffect(() => {
    if (user?.schoolId) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    if (!user?.schoolId) return

    const storedSchools = JSON.parse(localStorage.getItem("ikaabe_schools") || "[]")
    const currentSchool = storedSchools.find((s: School) => s.id === user.schoolId)

    const smsBalances = JSON.parse(localStorage.getItem("ikaabe_sms_balances") || "{}")
    const currentBalance = smsBalances[user.schoolId] || 0

    const storedStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${user.schoolId}`) || "[]")
    const storedTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${user.schoolId}`) || "[]")
    const storedParents = JSON.parse(localStorage.getItem("ikaabe_parents") || "[]")
    const storedQueue = JSON.parse(localStorage.getItem(`ikaabe_sms_queue_${user.schoolId}`) || "[]")
    const storedLogs = JSON.parse(localStorage.getItem("ikaabe_sms_logs") || "[]").filter(
      (l: SMSLog) => l.schoolId === user.schoolId,
    )

    console.log("[v0] SMS Page - Loaded parents:", storedParents.length)
    console.log("[v0] SMS Page - Loaded teachers:", storedTeachers.length)

    setSchool(currentSchool)
    setSmsBalance(currentBalance)
    setStudents(storedStudents)
    setTeachers(storedTeachers)
    setParents(storedParents)
    setQueue(storedQueue)
    setLogs(storedLogs)
    setLoading(false)
  }

  const handleSendSMS = () => {
    if (!user?.schoolId) return
    if (!sendForm.message || sendForm.selectedRecipients.length === 0) {
      toast({
        title: "Error",
        description: "Please enter a message and select recipients",
        variant: "destructive",
      })
      return
    }

    const requiredCredits = sendForm.selectedRecipients.length

    if (smsBalance < requiredCredits) {
      toast({
        title: "Insufficient Credits",
        description: `You need ${requiredCredits} SMS credits but only have ${smsBalance}`,
        variant: "destructive",
      })
      return
    }

    const newQueue: SMSQueue = {
      id: `sms-queue-${Date.now()}`,
      schoolId: user.schoolId,
      message: sendForm.message,
      recipients: sendForm.selectedRecipients,
      recipientType: sendForm.recipientType,
      status: "pending",
      priority: "normal",
      createdAt: new Date().toISOString(),
      createdBy: user.id,
      sentCount: 0,
      failedCount: 0,
      totalCost: 0,
    }

    const updatedQueue = [...queue, newQueue]
    localStorage.setItem(`ikaabe_sms_queue_${user.schoolId}`, JSON.stringify(updatedQueue))
    setQueue(updatedQueue)

    setTimeout(() => processQueue(newQueue), 1000)

    setShowSendDialog(false)
    setSendForm({
      recipientType: "parent",
      message: "",
      selectedRecipients: [],
    })

    toast({
      title: "SMS Queued",
      description: `Your message has been queued for ${requiredCredits} recipients`,
    })
  }

  const processQueue = (queueItem: SMSQueue) => {
    if (!user?.schoolId) return

    const newLogs: SMSLog[] = queueItem.recipients.map((recipient) => ({
      id: `sms-log-${Date.now()}-${Math.random()}`,
      schoolId: user.schoolId!,
      queueId: queueItem.id,
      message: queueItem.message,
      recipient,
      status: "sent" as const,
      response: "Message delivered successfully",
      sentAt: new Date().toISOString(),
      cost: 1,
    }))

    const updatedQueue = queue.map((q) =>
      q.id === queueItem.id
        ? {
            ...q,
            status: "sent" as const,
            processedAt: new Date().toISOString(),
            sentCount: queueItem.recipients.length,
            totalCost: queueItem.recipients.length,
          }
        : q,
    )

    const allLogs = JSON.parse(localStorage.getItem("ikaabe_sms_logs") || "[]")
    const updatedLogs = [...allLogs, ...newLogs]

    const smsBalances = JSON.parse(localStorage.getItem("ikaabe_sms_balances") || "{}")
    const newBalance = (smsBalances[user.schoolId] || 0) - queueItem.recipients.length
    smsBalances[user.schoolId] = newBalance
    localStorage.setItem("ikaabe_sms_balances", JSON.stringify(smsBalances))

    const transaction = {
      id: `sms-txn-${Date.now()}`,
      schoolId: user.schoolId,
      type: "debit",
      amount: queueItem.recipients.length,
      balance: newBalance,
      description: `Sent SMS to ${queueItem.recipients.length} recipients`,
      performedBy: user.id,
      performedByName: user.name,
      createdAt: new Date().toISOString(),
      relatedQueueId: queueItem.id,
    }

    const allTransactions = JSON.parse(localStorage.getItem("ikaabe_sms_transactions") || "[]")
    localStorage.setItem("ikaabe_sms_transactions", JSON.stringify([...allTransactions, transaction]))

    localStorage.setItem(`ikaabe_sms_queue_${user.schoolId}`, JSON.stringify(updatedQueue))
    localStorage.setItem("ikaabe_sms_logs", JSON.stringify(updatedLogs))

    setQueue(updatedQueue)
    setLogs([...logs, ...newLogs])
    setSmsBalance(newBalance)

    toast({
      title: "SMS Sent",
      description: `Successfully sent ${queueItem.recipients.length} messages`,
    })
  }

  const handleRequestCredits = () => {
    if (!user?.schoolId || !requestForm.amount || !requestForm.reason) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    const storedSchools = JSON.parse(localStorage.getItem("ikaabe_schools") || "[]")
    const currentSchool = storedSchools.find((s: School) => s.id === user.schoolId)
    const schoolName = currentSchool?.name || user.name || "Unknown School"

    const request: SMSRequest = {
      id: `sms-req-${Date.now()}`,
      schoolId: user.schoolId,
      schoolName: schoolName,
      requestedAmount: Number.parseInt(requestForm.amount),
      reason: requestForm.reason,
      status: "pending",
      requestedBy: user.id,
      requestedByName: user.name,
      requestedAt: new Date().toISOString(),
    }

    const allRequests = JSON.parse(localStorage.getItem("ikaabe_sms_requests") || "[]")
    const updatedRequests = [...allRequests, request]
    localStorage.setItem("ikaabe_sms_requests", JSON.stringify(updatedRequests))

    setShowRequestDialog(false)
    setRequestForm({ amount: "", reason: "" })

    toast({
      title: "Guul",
      description: "Codsigaagi waa la gudbiyay waxaadna ku heli doontaa sida ugu dhaqsiyaha badan",
    })
  }

  const getRecipientsList = () => {
    console.log("[v0] getRecipientsList called - recipientType:", sendForm.recipientType)
    console.log("[v0] Parents array length:", parents.length)
    console.log("[v0] Teachers array length:", teachers.length)

    if (sendForm.recipientType === "parent") {
      const parentsList = parents.map((p) => ({ id: p.phone, name: p.name, phone: p.phone }))
      console.log("[v0] Returning parents list:", parentsList.length)
      return parentsList
    } else if (sendForm.recipientType === "teacher") {
      const teachersList = teachers.map((t) => ({ id: t.phone, name: t.name, phone: t.phone }))
      console.log("[v0] Returning teachers list:", teachersList.length)
      return teachersList
    }
    return []
  }

  const toggleRecipient = (phone: string) => {
    setSendForm((prev) => ({
      ...prev,
      selectedRecipients: prev.selectedRecipients.includes(phone)
        ? prev.selectedRecipients.filter((p) => p !== phone)
        : [...prev.selectedRecipients, phone],
    }))
  }

  const selectAllRecipients = () => {
    const allPhones = getRecipientsList().map((r) => r.phone)
    const allSelected = allPhones.every((phone) => sendForm.selectedRecipients.includes(phone))

    console.log("[v0] Select All clicked")
    console.log("[v0] Total recipients:", allPhones.length)
    console.log("[v0] Currently selected:", sendForm.selectedRecipients.length)
    console.log("[v0] All selected:", allSelected)

    if (allSelected) {
      // Deselect all
      setSendForm((prev) => ({
        ...prev,
        selectedRecipients: [],
      }))
      console.log("[v0] Deselected all recipients")
    } else {
      // Select all
      setSendForm((prev) => ({
        ...prev,
        selectedRecipients: allPhones,
      }))
      console.log("[v0] Selected all recipients:", allPhones.length)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  const sentToday = logs.filter(
    (l) => new Date(l.sentAt).toDateString() === new Date().toDateString() && l.status === "sent",
  ).length
  const pendingQueue = queue.filter((q) => q.status === "pending").length

  return (
    <div className="space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/school-admin")} className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">SMS Management</h2>
            <p className="text-muted-foreground">Send messages to parents and teachers</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowRequestDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Request Credits
          </Button>
          <Button onClick={() => setShowSendDialog(true)}>
            <Send className="mr-2 h-4 w-4" />
            Send SMS
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SMS Balance</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{smsBalance}</div>
            <p className="text-xs text-muted-foreground">
              {smsBalance < 10 ? "Low balance - request more credits" : "Available credits"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sentToday}</div>
            <p className="text-xs text-muted-foreground">Messages delivered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Queue</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingQueue}</div>
            <p className="text-xs text-muted-foreground">Messages in queue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.filter((l) => l.status === "sent").length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="history" className="space-y-4">
        <TabsList>
          <TabsTrigger value="history">Message History</TabsTrigger>
          <TabsTrigger value="queue">Queue Status</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS History</CardTitle>
              <CardDescription>All messages sent from your school</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.slice(0, 20).map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{new Date(log.sentAt).toLocaleString()}</TableCell>
                      <TableCell>{log.recipient}</TableCell>
                      <TableCell className="max-w-xs truncate">{log.message}</TableCell>
                      <TableCell>
                        <Badge variant={log.status === "sent" ? "default" : "destructive"}>{log.status}</Badge>
                      </TableCell>
                      <TableCell>{log.cost} SMS</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="queue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Message Queue</CardTitle>
              <CardDescription>Messages waiting to be sent</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Created</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {queue.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{new Date(item.createdAt).toLocaleString()}</TableCell>
                      <TableCell>{item.recipients.length}</TableCell>
                      <TableCell className="max-w-xs truncate">{item.message}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.status === "sent" ? "default" : item.status === "failed" ? "destructive" : "secondary"
                          }
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {item.sentCount}/{item.recipients.length}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Send SMS</DialogTitle>
            <DialogDescription>Send messages to parents or teachers. Balance: {smsBalance} SMS</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Recipient Type</Label>
              <Select
                value={sendForm.recipientType}
                onValueChange={(value: any) =>
                  setSendForm({ ...sendForm, recipientType: value, selectedRecipients: [] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="parent">Parents</SelectItem>
                  <SelectItem value="teacher">Teachers</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label>Select Recipients</Label>
                <Button size="sm" variant="outline" onClick={selectAllRecipients}>
                  {getRecipientsList().length > 0 &&
                  getRecipientsList().every((r) => sendForm.selectedRecipients.includes(r.phone))
                    ? "Deselect All"
                    : "Select All"}
                </Button>
              </div>
              <div className="border rounded-md p-4 max-h-48 overflow-y-auto space-y-2">
                {getRecipientsList().map((recipient) => (
                  <div key={recipient.id} className="flex items-center space-x-2">
                    <Checkbox
                      checked={sendForm.selectedRecipients.includes(recipient.phone)}
                      onCheckedChange={() => toggleRecipient(recipient.phone)}
                    />
                    <label className="text-sm">
                      {recipient.name} ({recipient.phone})
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Selected: {sendForm.selectedRecipients.length} recipients</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your message..."
                value={sendForm.message}
                onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })}
                rows={4}
              />
              <p className="text-sm text-muted-foreground">Cost: {sendForm.selectedRecipients.length} SMS credits</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSendDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendSMS}>Send SMS</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request SMS Credits</DialogTitle>
            <DialogDescription>Request additional SMS credits from the super admin</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Number of SMS Credits</Label>
              <Input
                id="amount"
                type="number"
                placeholder="100"
                value={requestForm.amount}
                onChange={(e) => setRequestForm({ ...requestForm, amount: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Why do you need more credits?"
                value={requestForm.reason}
                onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRequestDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleRequestCredits}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
