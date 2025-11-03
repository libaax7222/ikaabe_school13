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
import { MessageCircle, Plus, Settings, TrendingUp, CheckCircle, XCircle, Clock, ArrowLeft, Minus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { School, SMSConfig, SMSTransaction, SMSRequest, SMSLog } from "@/lib/types"

export default function SMSManagementPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [schools, setSchools] = useState<School[]>([])
  const [smsBalances, setSmsBalances] = useState<Record<string, number>>({})
  const [smsConfig, setSmsConfig] = useState<SMSConfig | null>(null)
  const [transactions, setTransactions] = useState<SMSTransaction[]>([])
  const [requests, setRequests] = useState<SMSRequest[]>([])
  const [logs, setLogs] = useState<SMSLog[]>([])
  const [showConfigDialog, setShowConfigDialog] = useState(false)
  const [showCreditDialog, setShowCreditDialog] = useState(false)
  const [showDeductDialog, setShowDeductDialog] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<SMSRequest | null>(null)
  const [approveAmount, setApproveAmount] = useState("")
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null)
  const [creditAmount, setCreditAmount] = useState("")
  const [deductAmount, setDeductAmount] = useState("")
  const [configForm, setConfigForm] = useState({
    apiUrl: "",
    apiKey: "",
    senderId: "",
    provider: "SendSMSGate" as const,
  })

  useEffect(() => {
    if (user?.role !== "super_admin") {
      router.push("/login")
      return
    }
    loadData()
  }, [user, router])

  const loadData = () => {
    console.log("[v0] Super Admin SMS - Loading data...")

    const storedSchools = JSON.parse(localStorage.getItem("ikaabe_schools") || "[]")
    const storedBalances = JSON.parse(localStorage.getItem("ikaabe_sms_balances") || "{}")
    const storedConfig = JSON.parse(localStorage.getItem("ikaabe_sms_config") || "null")
    const storedTransactions = JSON.parse(localStorage.getItem("ikaabe_sms_transactions") || "[]")
    const storedRequests = JSON.parse(localStorage.getItem("ikaabe_sms_requests") || "[]")
    const storedLogs = JSON.parse(localStorage.getItem("ikaabe_sms_logs") || "[]")

    console.log("[v0] Loaded SMS requests from localStorage:", storedRequests)
    console.log("[v0] Total requests found:", storedRequests.length)

    const pendingRequests = storedRequests.filter((r: SMSRequest) => r.status === "pending")
    console.log("[v0] Pending requests after filtering:", pendingRequests)
    console.log("[v0] Number of pending requests:", pendingRequests.length)

    setSchools(storedSchools)
    setSmsBalances(storedBalances)
    setSmsConfig(storedConfig)
    setTransactions(storedTransactions)
    setRequests(pendingRequests)
    setLogs(storedLogs)

    if (storedConfig) {
      setConfigForm({
        apiUrl: storedConfig.apiUrl,
        apiKey: storedConfig.apiKey,
        senderId: storedConfig.senderId,
        provider: storedConfig.provider,
      })
    }

    setLoading(false)
    console.log("[v0] Super Admin SMS - Data loading complete")
  }

  const getDailyUsage = (schoolId: string) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayLogs = logs.filter((log) => {
      const logDate = new Date(log.sentAt)
      logDate.setHours(0, 0, 0, 0)
      return log.schoolId === schoolId && logDate.getTime() === today.getTime()
    })
    return todayLogs.reduce((sum, log) => sum + log.cost, 0)
  }

  const handleSaveConfig = () => {
    const config: SMSConfig = {
      id: smsConfig?.id || `sms-config-${Date.now()}`,
      ...configForm,
      isActive: true,
      updatedAt: new Date().toISOString(),
      updatedBy: user?.id || "",
    }

    localStorage.setItem("ikaabe_sms_config", JSON.stringify(config))
    setSmsConfig(config)
    setShowConfigDialog(false)
    toast({
      title: "SMS Configuration Saved",
      description: "SMS provider settings have been updated successfully.",
    })
  }

  const handleAddCredits = () => {
    if (!selectedSchool || !creditAmount) return

    const amount = Number.parseInt(creditAmount)
    const currentBalance = smsBalances[selectedSchool.id] || 0
    const newBalance = currentBalance + amount

    const updatedBalances = { ...smsBalances, [selectedSchool.id]: newBalance }

    const transaction: SMSTransaction = {
      id: `sms-txn-${Date.now()}`,
      schoolId: selectedSchool.id,
      type: "credit",
      amount,
      balance: newBalance,
      description: `Added ${amount} SMS credits`,
      performedBy: user?.id || "",
      performedByName: user?.name || "",
      createdAt: new Date().toISOString(),
    }

    const allTransactions = [...transactions, transaction]

    localStorage.setItem("ikaabe_sms_balances", JSON.stringify(updatedBalances))
    localStorage.setItem("ikaabe_sms_transactions", JSON.stringify(allTransactions))

    setSmsBalances(updatedBalances)
    setTransactions(allTransactions)
    setShowCreditDialog(false)
    setSelectedSchool(null)
    setCreditAmount("")

    toast({
      title: "Credits Added",
      description: `${amount} SMS credits added to ${selectedSchool.name}`,
    })
  }

  const handleDeductCredits = () => {
    if (!selectedSchool || !deductAmount) return

    const amount = Number.parseInt(deductAmount)
    const currentBalance = smsBalances[selectedSchool.id] || 0

    if (amount > currentBalance) {
      toast({
        title: "Insufficient Balance",
        description: `Cannot deduct ${amount} SMS. Current balance is ${currentBalance} SMS.`,
        variant: "destructive",
      })
      return
    }

    const newBalance = currentBalance - amount
    const updatedBalances = { ...smsBalances, [selectedSchool.id]: newBalance }

    const transaction: SMSTransaction = {
      id: `sms-txn-${Date.now()}`,
      schoolId: selectedSchool.id,
      type: "debit",
      amount,
      balance: newBalance,
      description: `Deducted ${amount} SMS credits`,
      performedBy: user?.id || "",
      performedByName: user?.name || "",
      createdAt: new Date().toISOString(),
    }

    const allTransactions = [...transactions, transaction]

    localStorage.setItem("ikaabe_sms_balances", JSON.JSON.stringify(updatedBalances))
    localStorage.setItem("ikaabe_sms_transactions", JSON.stringify(allTransactions))

    setSmsBalances(updatedBalances)
    setTransactions(allTransactions)
    setShowDeductDialog(false)
    setSelectedSchool(null)
    setDeductAmount("")

    toast({
      title: "Credits Deducted",
      description: `${amount} SMS credits deducted from ${selectedSchool.name}`,
    })
  }

  const handleApproveRequest = () => {
    console.log("[v0] Approve button clicked")
    console.log("[v0] Selected request:", selectedRequest)
    console.log("[v0] Approve amount:", approveAmount)

    if (!selectedRequest || !approveAmount) {
      console.log("[v0] Missing request or amount")
      toast({
        title: "Error",
        description: "Please enter the SMS amount to approve",
        variant: "destructive",
      })
      return
    }

    const amount = Number.parseInt(approveAmount)
    console.log("[v0] Parsed amount:", amount)

    const currentBalance = smsBalances[selectedRequest.schoolId] || 0
    const newBalance = currentBalance + amount

    const updatedBalances = { ...smsBalances, [selectedRequest.schoolId]: newBalance }

    const transaction: SMSTransaction = {
      id: `sms-txn-${Date.now()}`,
      schoolId: selectedRequest.schoolId,
      type: "credit",
      amount,
      balance: newBalance,
      description: `Approved request: ${selectedRequest.reason}`,
      performedBy: user?.id || "",
      performedByName: user?.name || "",
      createdAt: new Date().toISOString(),
    }

    console.log("[v0] Created transaction:", transaction)

    const updatedRequests = requests.filter((r) => r.id !== selectedRequest.id)
    const allRequests = JSON.parse(localStorage.getItem("ikaabe_sms_requests") || "[]").map((r: SMSRequest) =>
      r.id === selectedRequest.id
        ? {
            ...r,
            status: "approved" as const,
            approvedAmount: amount,
            reviewedBy: user?.id,
            reviewedByName: user?.name,
            reviewedAt: new Date().toISOString(),
          }
        : r,
    )

    localStorage.setItem("ikaabe_sms_balances", JSON.stringify(updatedBalances))
    localStorage.setItem("ikaabe_sms_transactions", JSON.stringify([...transactions, transaction]))
    localStorage.setItem("ikaabe_sms_requests", JSON.stringify(allRequests))
    console.log("[v0] Saved successfully")

    setSmsBalances(updatedBalances)
    setTransactions([...transactions, transaction])
    setRequests(updatedRequests)
    setShowApproveDialog(false)
    setSelectedRequest(null)
    setApproveAmount("")

    toast({
      title: "Codsiga waa la aqbalay",
      description: `${amount} SMS ayaa lagu daray ${selectedRequest.schoolName}`,
    })

    console.log("[v0] Approve process completed")
  }

  const handleRejectRequest = (request: SMSRequest) => {
    console.log("[v0] Reject button clicked for request:", request)

    const updatedRequests = requests.filter((r) => r.id !== request.id)
    const allRequests = JSON.parse(localStorage.getItem("ikaabe_sms_requests") || "[]").map((r: SMSRequest) =>
      r.id === request.id
        ? {
            ...r,
            status: "rejected" as const,
            reviewedBy: user?.id,
            reviewedByName: user?.name,
            reviewedAt: new Date().toISOString(),
          }
        : r,
    )

    console.log("[v0] Saving rejected request to localStorage...")
    localStorage.setItem("ikaabe_sms_requests", JSON.stringify(allRequests))
    console.log("[v0] Saved successfully")

    setRequests(updatedRequests)

    toast({
      title: "Codsiga waa la diiday",
      description: `Codsigii ${request.schoolName} waa la diiday`,
    })

    console.log("[v0] Reject process completed")
  }

  const totalSMSSent = logs.filter((l) => l.status === "sent").length
  const totalSMSFailed = logs.filter((l) => l.status === "failed").length
  const totalCreditsUsed = transactions.filter((t) => t.type === "debit").reduce((sum, t) => sum + t.amount, 0)
  const totalCreditsAdded = transactions.filter((t) => t.type === "credit").reduce((sum, t) => sum + t.amount, 0)

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/super-admin")} className="hover:bg-accent">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">SMS Management</h2>
            <p className="text-muted-foreground">Manage SMS credits, configuration, and monitor usage</p>
          </div>
        </div>
        <Button onClick={() => setShowConfigDialog(true)}>
          <Settings className="mr-2 h-4 w-4" />
          Configure SMS
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total SMS Sent</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSMSSent}</div>
            <p className="text-xs text-muted-foreground">Across all schools</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed SMS</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSMSFailed}</div>
            <p className="text-xs text-muted-foreground">Delivery failures</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credits Used</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCreditsUsed}</div>
            <p className="text-xs text-muted-foreground">Total SMS credits consumed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.length}</div>
            <p className="text-xs text-muted-foreground">Schools requesting credits</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="schools" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schools">Schools & Credits</TabsTrigger>
          <TabsTrigger value="requests">Credit Requests</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="logs">SMS Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="schools" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>School SMS Balances</CardTitle>
              <CardDescription>Manage SMS credits for each school</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>School Name</TableHead>
                    <TableHead>SMS Balance</TableHead>
                    <TableHead>Daily Usage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schools
                    .filter((school) => school.status === "active")
                    .map((school) => {
                      const dailyUsage = getDailyUsage(school.id)
                      const balance = smsBalances[school.id] || 0
                      return (
                        <TableRow key={school.id}>
                          <TableCell className="font-medium">{school.name}</TableCell>
                          <TableCell>
                            <Badge variant={balance < 10 ? "destructive" : "default"}>{balance} SMS</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">{dailyUsage} SMS today</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={school.status === "active" ? "default" : "secondary"}>
                              {school.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedSchool(school)
                                  setShowCreditDialog(true)
                                }}
                              >
                                <Plus className="mr-2 h-4 w-4" />
                                Add
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  setSelectedSchool(school)
                                  setShowDeductDialog(true)
                                }}
                              >
                                <Minus className="mr-2 h-4 w-4" />
                                Deduct
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS Credit Requests</CardTitle>
              <CardDescription>Review and approve credit requests from schools</CardDescription>
            </CardHeader>
            <CardContent>
              {requests.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No pending requests</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>School</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Requested By</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell className="font-medium">{request.schoolName}</TableCell>
                        <TableCell>
                          <Badge>{request.requestedAmount} SMS</Badge>
                        </TableCell>
                        <TableCell>{request.reason}</TableCell>
                        <TableCell>{request.requestedByName}</TableCell>
                        <TableCell>{new Date(request.requestedAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                console.log("[v0] Opening approve dialog for request:", request)
                                setSelectedRequest(request)
                                setApproveAmount(request.requestedAmount.toString())
                                setShowApproveDialog(true)
                              }}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleRejectRequest(request)}>
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS Transactions</CardTitle>
              <CardDescription>History of all SMS credit transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Performed By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(0, 20).map((txn) => {
                    const school = schools.find((s) => s.id === txn.schoolId)
                    return (
                      <TableRow key={txn.id}>
                        <TableCell>{new Date(txn.createdAt).toLocaleString()}</TableCell>
                        <TableCell>{school?.name || "Unknown"}</TableCell>
                        <TableCell>
                          <Badge variant={txn.type === "credit" ? "default" : "secondary"}>{txn.type}</Badge>
                        </TableCell>
                        <TableCell>{txn.amount}</TableCell>
                        <TableCell>{txn.balance}</TableCell>
                        <TableCell>{txn.description}</TableCell>
                        <TableCell>{txn.performedByName}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS Delivery Logs</CardTitle>
              <CardDescription>Detailed logs of all SMS sent</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.slice(0, 20).map((log) => {
                    const school = schools.find((s) => s.id === log.schoolId)
                    return (
                      <TableRow key={log.id}>
                        <TableCell>{new Date(log.sentAt).toLocaleString()}</TableCell>
                        <TableCell>{school?.name || "Unknown"}</TableCell>
                        <TableCell>{log.recipient}</TableCell>
                        <TableCell className="max-w-xs truncate">{log.message}</TableCell>
                        <TableCell>
                          <Badge variant={log.status === "sent" ? "default" : "destructive"}>{log.status}</Badge>
                        </TableCell>
                        <TableCell>{log.cost} SMS</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>SMS Provider Configuration</DialogTitle>
            <DialogDescription>Configure your SMS provider API settings</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="provider">SMS Provider</Label>
              <Select
                value={configForm.provider}
                onValueChange={(value: any) => setConfigForm({ ...configForm, provider: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SendSMSGate">SendSMSGate</SelectItem>
                  <SelectItem value="AfricasTalking">Africa's Talking</SelectItem>
                  <SelectItem value="Custom">Custom Provider</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="apiUrl">API URL</Label>
              <Input
                id="apiUrl"
                placeholder="https://api.provider.com/send"
                value={configForm.apiUrl}
                onChange={(e) => setConfigForm({ ...configForm, apiUrl: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="Your API key"
                value={configForm.apiKey}
                onChange={(e) => setConfigForm({ ...configForm, apiKey: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="senderId">Sender ID</Label>
              <Input
                id="senderId"
                placeholder="IKAABE"
                value={configForm.senderId}
                onChange={(e) => setConfigForm({ ...configForm, senderId: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveConfig}>Save Configuration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreditDialog} onOpenChange={setShowCreditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add SMS Credits</DialogTitle>
            <DialogDescription>Add SMS credits to {selectedSchool?.name}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Number of SMS Credits</Label>
              <Input
                id="amount"
                type="number"
                placeholder="100"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Current balance: {smsBalances[selectedSchool?.id || ""] || 0} SMS
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCredits}>Add Credits</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeductDialog} onOpenChange={setShowDeductDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deduct SMS Credits</DialogTitle>
            <DialogDescription>Remove SMS credits from {selectedSchool?.name}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="deductAmount">Number of SMS Credits to Deduct</Label>
              <Input
                id="deductAmount"
                type="number"
                placeholder="50"
                value={deductAmount}
                onChange={(e) => setDeductAmount(e.target.value)}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Current balance: {smsBalances[selectedSchool?.id || ""] || 0} SMS
            </div>
            <div className="text-sm text-amber-600">
              Warning: This will permanently remove credits from the school's balance.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeductDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeductCredits}>
              Deduct Credits
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve SMS Request</DialogTitle>
            <DialogDescription>
              Review and approve SMS credit request from {selectedRequest?.schoolName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>School Name</Label>
              <div className="text-sm font-medium">{selectedRequest?.schoolName}</div>
            </div>
            <div className="grid gap-2">
              <Label>Requested Amount</Label>
              <div className="text-sm text-muted-foreground">{selectedRequest?.requestedAmount} SMS</div>
            </div>
            <div className="grid gap-2">
              <Label>Reason</Label>
              <div className="text-sm text-muted-foreground">{selectedRequest?.reason}</div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="approveAmount">Amount to Approve (You can edit this)</Label>
              <Input
                id="approveAmount"
                type="number"
                placeholder="500"
                value={approveAmount}
                onChange={(e) => setApproveAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                You can change the amount before approving. The school will receive the amount you enter here.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleApproveRequest}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Approve & Add Credits
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
