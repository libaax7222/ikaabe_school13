"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Building2,
  Users,
  GraduationCap,
  TrendingUp,
  Search,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Ban,
  CheckCircle,
  HardDrive,
  Calendar,
  Plus,
  Phone,
  Mail,
  MessageSquare,
  Bell,
  Edit,
  Trash2,
  Save,
  MessageCircle,
  Send,
  ArrowRight,
} from "lucide-react"
import { mockSchools } from "@/lib/mock-data"
import type { School, PaymentReminder } from "@/lib/types"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

export default function SuperAdminDashboard() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [schools, setSchools] = useState<School[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null)
  const [showActivateDialog, setShowActivateDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showAddSchoolDialog, setShowAddSchoolDialog] = useState(false)
  const [adminEmail, setAdminEmail] = useState("")
  const [adminPassword, setAdminPassword] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [newSchool, setNewSchool] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    adminEmail: "",
    adminPassword: "",
  })

  const [allStudents, setAllStudents] = useState<any[]>([])
  const [allTeachers, setAllTeachers] = useState<any[]>([])
  const [allClasses, setAllClasses] = useState<any[]>([])

  const [smsStats, setSmsStats] = useState({
    totalSent: 0,
    totalBalance: 0,
    pendingRequests: 0,
  })

  const [supportSettings, setSupportSettings] = useState({
    whatsapp: "",
    phone: "",
    supportEmail: "",
    infoEmail: "",
    welcomeMessage: "",
  })

  const [paymentReminders, setPaymentReminders] = useState<PaymentReminder[]>([])
  const [selectedReminder, setSelectedReminder] = useState<PaymentReminder | null>(null)
  const [showEditReminderDialog, setShowEditReminderDialog] = useState(false)
  const [editedMessage, setEditedMessage] = useState("")

  const [reminderMessageTemplate, setReminderMessageTemplate] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "super_admin") {
      router.push("/")
    } else {
      const pendingSchools = JSON.parse(localStorage.getItem("ikaabe_pending_schools") || "[]")
      const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
      const allSchools = [...mockSchools, ...pendingSchools, ...activatedSchools]
      setSchools(allSchools)

      const allStudentsData: any[] = []
      const allTeachersData: any[] = []
      const allClassesData: any[] = []

      // Load data for each school from their specific localStorage keys
      allSchools.forEach((school) => {
        const schoolStudents = JSON.parse(localStorage.getItem(`ikaabe_students_${school.id}`) || "[]")
        const schoolTeachers = JSON.parse(localStorage.getItem(`ikaabe_teachers_${school.id}`) || "[]")
        const schoolClasses = JSON.parse(localStorage.getItem(`ikaabe_classes_${school.id}`) || "[]")

        allStudentsData.push(...schoolStudents)
        allTeachersData.push(...schoolTeachers)
        allClassesData.push(...schoolClasses)
      })

      setAllStudents(allStudentsData)
      setAllTeachers(allTeachersData)
      setAllClasses(allClassesData)

      console.log("[v0] Super Admin - Loaded students from all schools:", allStudentsData.length)
      console.log("[v0] Super Admin - Loaded teachers from all schools:", allTeachersData.length)
      console.log("[v0] Super Admin - Loaded classes from all schools:", allClassesData.length)

      const savedSettings = localStorage.getItem("ikaabe_support_settings")
      if (savedSettings) {
        setSupportSettings(JSON.parse(savedSettings))
      } else {
        setSupportSettings({
          whatsapp: "0617222842",
          phone: "0612268088",
          supportEmail: "support@ikaabe.com",
          infoEmail: "info@ikaabe.com",
          welcomeMessage: "We are ready to help you 24/7. Contact us anytime!",
        })
      }

      const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
      setPaymentReminders(reminders)

      const savedTemplate = localStorage.getItem("ikaabe_payment_reminder_template")
      if (savedTemplate) {
        setReminderMessageTemplate(savedTemplate)
      } else {
        // Default template in Somali
        const defaultTemplate =
          "Maamule waxaan rajeynayaa in aad wanagsan tahay adiga iyo ardeydaada iyo macalimiintaada. Maamule waxaa la gaaray waqtigii lacagta aad bixin lahayd, fadlan lacagta ku bixi ilaa 5 bisha. Mahadsanid."
        setReminderMessageTemplate(defaultTemplate)
      }

      const smsLogs = JSON.parse(localStorage.getItem("ikaabe_sms_logs") || "[]")
      const smsRequests = JSON.parse(localStorage.getItem("ikaabe_sms_requests") || "[]")

      // Calculate total SMS sent
      const totalSent = smsLogs.filter((log: any) => log.status === "sent").length

      // Calculate total balance across all schools
      const totalBalance = allSchools.reduce((sum, school) => {
        return sum + (school.smsBalance || 0)
      }, 0)

      // Count pending SMS requests
      const pendingRequests = smsRequests.filter((req: any) => req.status === "pending").length

      setSmsStats({
        totalSent,
        totalBalance,
        pendingRequests,
      })

      generateMonthlyRemindersForAllSchools(allSchools)
    }
  }, [user, router])

  const generateMonthlyRemindersForAllSchools = (allSchools: School[]) => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    const currentDay = now.getDate()

    // Check if we've already generated reminders for this month
    const lastGenerationDate = localStorage.getItem("ikaabe_last_reminder_generation")
    if (lastGenerationDate === currentMonth) {
      console.log("[v0] Reminders already generated for this month:", currentMonth)
      return
    }

    // Only generate on the 1st of the month or if we haven't generated for this month yet
    if (currentDay !== 1 && lastGenerationDate) {
      return
    }

    console.log("[v0] Generating payment reminders for all schools for month:", currentMonth)

    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
    const dueDate = new Date(now.getFullYear(), now.getMonth(), 5).toISOString().split("T")[0]

    // Load message template
    const savedTemplate = localStorage.getItem("ikaabe_payment_reminder_template")
    const defaultMessage =
      "Maamule waxaan rajeynayaa in aad wanagsan tahay adiga iyo ardeydaada iyo macalimiintaada. Maamule waxaa la gaaray waqtigii lacagta aad bixin lahayd, fadlan lacagta ku bixi ilaa 5 bisha. Mahadsanid."
    const message = savedTemplate || defaultMessage

    // Generate reminders for all active schools that don't have one for this month
    const activeSchools = allSchools.filter((s) => s.status === "active")
    let newRemindersCount = 0

    activeSchools.forEach((school) => {
      const existingReminder = reminders.find((r) => r.schoolId === school.id && r.month === currentMonth)

      if (!existingReminder) {
        const newReminder: PaymentReminder = {
          id: `reminder_${school.id}_${Date.now()}`,
          schoolId: school.id,
          message: message,
          createdDate: now.toISOString().split("T")[0],
          dueDate,
          status: "pending",
          isVisible: true,
          month: currentMonth,
          createdBy: "system",
        }

        reminders.push(newReminder)
        newRemindersCount++
        console.log("[v0] Generated reminder for school:", school.name)
      }
    })

    if (newRemindersCount > 0) {
      localStorage.setItem("ikaabe_payment_reminders", JSON.stringify(reminders))
      localStorage.setItem("ikaabe_last_reminder_generation", currentMonth)
      setPaymentReminders(reminders)
      console.log("[v0] Generated", newRemindersCount, "new payment reminders")
    }
  }

  const getSchoolCounts = (schoolId: string) => {
    const students = allStudents.filter((s: any) => s.schoolId === schoolId)
    const teachers = allTeachers.filter((t: any) => t.schoolId === schoolId)
    const classes = allClasses.filter((c: any) => c.schoolId === schoolId)
    return {
      studentsCount: students.length,
      teachersCount: teachers.length,
      classesCount: classes.length,
    }
  }

  if (!user || user.role !== "super_admin") {
    return null
  }

  const filteredSchools = schools.filter((school) => {
    const matchesSearch =
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.email.toLowerCase().includes(searchQuery.toLowerCase())

    if (activeTab === "all") return matchesSearch
    if (activeTab === "pending") return matchesSearch && school.status === "pending"
    if (activeTab === "active") return matchesSearch && school.status === "active"
    if (activeTab === "suspended") return matchesSearch && school.status === "suspended"

    return matchesSearch
  })

  const totalStudents = schools
    .filter((s) => s.status === "active")
    .reduce((sum, school) => {
      const counts = getSchoolCounts(school.id)
      return sum + counts.studentsCount
    }, 0)

  const totalTeachers = schools
    .filter((s) => s.status === "active")
    .reduce((sum, school) => {
      const counts = getSchoolCounts(school.id)
      return sum + counts.teachersCount
    }, 0)

  const activeSchools = schools.filter((s) => s.status === "active").length
  const pendingSchools = schools.filter((s) => s.status === "pending").length

  const selectedSchoolCounts = selectedSchool ? getSchoolCounts(selectedSchool.id) : null

  const handleActivateSchool = () => {
    if (!selectedSchool || !adminEmail || !adminPassword) return

    const activatedSchool = {
      ...selectedSchool,
      status: "active" as const,
      adminEmail,
      adminPassword,
      subscriptionStatus: "trial" as const,
    }

    const pendingSchools = JSON.parse(localStorage.getItem("ikaabe_pending_schools") || "[]")
    const updatedPending = pendingSchools.filter((s: School) => s.id !== selectedSchool.id)
    localStorage.setItem("ikaabe_pending_schools", JSON.stringify(updatedPending))

    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    activatedSchools.push(activatedSchool)
    localStorage.setItem("ikaabe_activated_schools", JSON.stringify(activatedSchools))

    setSchools(schools.map((school) => (school.id === selectedSchool.id ? activatedSchool : school)))

    setShowActivateDialog(false)
    setSelectedSchool(null)
    setAdminEmail("")
    setAdminPassword("")
  }

  const handleSuspendSchool = (school: School) => {
    const updatedSchool = { ...school, status: "suspended" as const, subscriptionStatus: "inactive" as const }

    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const updatedSchools = activatedSchools.map((s: School) => (s.id === school.id ? updatedSchool : s))
    localStorage.setItem("ikaabe_activated_schools", JSON.stringify(updatedSchools))

    setSchools(schools.map((s) => (s.id === school.id ? updatedSchool : s)))
  }

  const handleReactivateSchool = (school: School) => {
    const updatedSchool = { ...school, status: "active" as const, subscriptionStatus: "active" as const }

    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const updatedSchools = activatedSchools.map((s: School) => (s.id === school.id ? updatedSchool : s))
    localStorage.setItem("ikaabe_activated_schools", JSON.stringify(updatedSchools))

    setSchools(schools.map((s) => (s.id === school.id ? updatedSchool : s)))
  }

  const handleAddSchool = () => {
    if (!newSchool.name || !newSchool.email || !newSchool.adminEmail || !newSchool.adminPassword) {
      return
    }

    const school: School = {
      id: `school_${Date.now()}`,
      name: newSchool.name,
      email: newSchool.email,
      phone: newSchool.phone,
      address: newSchool.address,
      studentsCount: 0,
      teachersCount: 0,
      status: "active",
      subscriptionStatus: "trial",
      subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      createdAt: new Date().toISOString().split("T")[0],
      adminEmail: newSchool.adminEmail,
      adminPassword: newSchool.adminPassword,
      totalLogins: 0,
      lastLoginDate: "Never",
      storageUsed: 0,
    }

    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    activatedSchools.push(school)
    localStorage.setItem("ikaabe_activated_schools", JSON.stringify(activatedSchools))

    setSchools([...schools, school])
    setShowAddSchoolDialog(false)
    setNewSchool({
      name: "",
      email: "",
      phone: "",
      address: "",
      adminEmail: "",
      adminPassword: "",
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle2 className="h-4 w-4" />
      case "suspended":
        return <Ban className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "active":
        return "default"
      case "pending":
        return "secondary"
      case "suspended":
        return "destructive"
      default:
        return "outline"
    }
  }

  const handleSaveSupportSettings = () => {
    localStorage.setItem("ikaabe_support_settings", JSON.stringify(supportSettings))
    alert("Support settings saved successfully!")
  }

  const handleSaveReminderTemplate = () => {
    if (!reminderMessageTemplate.trim()) {
      alert("Please enter a message template")
      return
    }
    localStorage.setItem("ikaabe_payment_reminder_template", reminderMessageTemplate)
    alert("Payment reminder template saved successfully!")
  }

  const handleApprovePayment = (reminder: PaymentReminder) => {
    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
    const updatedReminders = reminders.map((r) =>
      r.id === reminder.id
        ? {
            ...r,
            status: "approved" as const,
            isVisible: false,
            approvedBy: user?.id,
            approvedDate: new Date().toISOString().split("T")[0],
          }
        : r,
    )
    localStorage.setItem("ikaabe_payment_reminders", JSON.stringify(updatedReminders))
    setPaymentReminders(updatedReminders)
  }

  const handleEditReminder = () => {
    if (!selectedReminder || !editedMessage) return

    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
    const updatedReminders = reminders.map((r) => (r.id === selectedReminder.id ? { ...r, message: editedMessage } : r))
    localStorage.setItem("ikaabe_payment_reminders", JSON.stringify(updatedReminders))
    setPaymentReminders(updatedReminders)
    setShowEditReminderDialog(false)
    setSelectedReminder(null)
    setEditedMessage("")
  }

  const handleDeleteReminder = (reminder: PaymentReminder) => {
    if (!confirm("Are you sure you want to delete this reminder?")) return

    const reminders: PaymentReminder[] = JSON.parse(localStorage.getItem("ikaabe_payment_reminders") || "[]")
    const updatedReminders = reminders.filter((r) => r.id !== reminder.id)
    localStorage.setItem("ikaabe_payment_reminders", JSON.stringify(updatedReminders))
    setPaymentReminders(updatedReminders)
  }

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Welcome back, Super Admin!</h1>
          <p className="text-blue-100">Manage all schools and monitor system performance</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
            <div className="h-1 bg-gradient-blue"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{t("totalSchools")}</CardTitle>
              <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{activeSchools}</div>
              <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {pendingSchools} {t("pending")} approvals
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
            <div className="h-1 bg-gradient-green"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{t("totalStudents")}</CardTitle>
              <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalStudents}</div>
              <p className="text-xs text-gray-600 font-medium mt-1">Across active schools</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
            <div className="h-1 bg-gradient-orange"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{t("totalTeachers")}</CardTitle>
              <div className="h-12 w-12 rounded-xl bg-orange-100 flex items-center justify-center">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalTeachers}</div>
              <p className="text-xs text-gray-600 font-medium mt-1">Active educators</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover-lift overflow-hidden bg-white">
            <div className="h-1 bg-gradient-purple"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Revenue</CardTitle>
              <div className="h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">$12,450</div>
              <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +12% from last month
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-lg overflow-hidden bg-gradient-to-br from-teal-50 to-cyan-50">
          <div className="h-1 bg-gradient-to-r from-teal-500 to-cyan-500"></div>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="h-10 w-10 rounded-lg bg-teal-100 flex items-center justify-center">
                    <MessageCircle className="h-5 w-5 text-teal-600" />
                  </div>
                  SMS Management
                </CardTitle>
                <CardDescription className="mt-2">
                  Monitor SMS usage, manage credits, and configure SMS provider settings
                </CardDescription>
              </div>
              <Button
                onClick={() => router.push("/super-admin/sms")}
                className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
              >
                Manage SMS
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Send className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total SMS Sent</p>
                    <p className="text-2xl font-bold text-gray-900">{smsStats.totalSent}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Across all schools</p>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Balance</p>
                    <p className="text-2xl font-bold text-gray-900">{smsStats.totalBalance}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">SMS credits remaining</p>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Requests</p>
                    <p className="text-2xl font-bold text-gray-900">{smsStats.pendingRequests}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Support Settings Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              {t("supportSettings")}
            </CardTitle>
            <CardDescription>Edit contact information and support messages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    WhatsApp Number
                  </Label>
                  <Input
                    id="whatsapp"
                    placeholder="0617222842"
                    value={supportSettings.whatsapp || ""}
                    onChange={(e) => setSupportSettings({ ...supportSettings, whatsapp: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    placeholder="0612268088"
                    value={supportSettings.phone || ""}
                    onChange={(e) => setSupportSettings({ ...supportSettings, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Support Email
                  </Label>
                  <Input
                    id="support-email"
                    type="email"
                    placeholder="support@ikaabe.com"
                    value={supportSettings.supportEmail || ""}
                    onChange={(e) => setSupportSettings({ ...supportSettings, supportEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="info-email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Info Email
                  </Label>
                  <Input
                    id="info-email"
                    type="email"
                    placeholder="info@ikaabe.com"
                    value={supportSettings.infoEmail || ""}
                    onChange={(e) => setSupportSettings({ ...supportSettings, infoEmail: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="welcome-message">Welcome Message</Label>
                <Textarea
                  id="welcome-message"
                  placeholder="Enter welcome message for support page..."
                  value={supportSettings.welcomeMessage || ""}
                  onChange={(e) => setSupportSettings({ ...supportSettings, welcomeMessage: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveSupportSettings}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save Support Settings
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Reminders Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {t("paymentReminders")}
            </CardTitle>
            <CardDescription>{t("managePaymentReminders")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="border border-border rounded-lg p-4 bg-muted/30">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="reminder-template" className="text-base font-semibold">
                      {t("reminderMessageTemplate")}
                    </Label>
                    <Badge variant="secondary">Default Template</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This message will be used when auto-generating payment reminders on the 1st of each month.
                  </p>
                  <Textarea
                    id="reminder-template"
                    value={reminderMessageTemplate}
                    onChange={(e) => setReminderMessageTemplate(e.target.value)}
                    rows={4}
                    placeholder="Enter the default payment reminder message..."
                    className="resize-none"
                  />
                  <div className="flex justify-end">
                    <Button onClick={handleSaveReminderTemplate} size="sm">
                      <Save className="h-4 w-4 mr-2" />
                      {t("saveChanges")}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Existing reminders list */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm text-muted-foreground">Active Reminders</h4>
                {paymentReminders.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
                    No payment reminders yet. They will be auto-generated on the 1st of each month.
                  </div>
                ) : (
                  paymentReminders.map((reminder) => {
                    const school = schools.find((s) => s.id === reminder.schoolId)
                    return (
                      <div
                        key={reminder.id}
                        className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold">{school?.name || "Unknown School"}</h4>
                            <Badge
                              variant={
                                reminder.status === "approved"
                                  ? "default"
                                  : reminder.status === "dismissed"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {reminder.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{reminder.message}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Month: {reminder.month}</span>
                            <span>Due: {reminder.dueDate}</span>
                            <span>Created: {reminder.createdDate}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {reminder.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedReminder(reminder)
                                  setEditedMessage(reminder.message)
                                  setShowEditReminderDialog(true)
                                }}
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                {t("editReminder")}
                              </Button>
                              <Button size="sm" onClick={() => handleApprovePayment(reminder)}>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                {t("approvePayment")}
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => handleDeleteReminder(reminder)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schools Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{t("schools")}</CardTitle>
                <CardDescription>Manage all registered schools and their subscriptions</CardDescription>
              </div>
              <Button onClick={() => setShowAddSchoolDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t("addSchool")}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search schools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="all">All ({schools.length})</TabsTrigger>
                  <TabsTrigger value="pending">
                    Pending ({schools.filter((s) => s.status === "pending").length})
                  </TabsTrigger>
                  <TabsTrigger value="active">
                    Active ({schools.filter((s) => s.status === "active").length})
                  </TabsTrigger>
                  <TabsTrigger value="suspended">
                    Suspended ({schools.filter((s) => s.status === "suspended").length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-4">
                  {/* Schools List */}
                  <div className="space-y-3">
                    {filteredSchools.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No schools found in this category</div>
                    ) : (
                      filteredSchools.map((school) => (
                        <div
                          key={school.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-foreground">{school.name}</h3>
                              <Badge variant={getStatusVariant(school.status)} className="gap-1">
                                {getStatusIcon(school.status)}
                                <span className="capitalize">{school.status}</span>
                              </Badge>
                              {school.status === "pending" && (
                                <Badge variant="outline" className="gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  Needs Activation
                                </Badge>
                              )}
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                              <div>
                                <span className="font-medium text-foreground">
                                  {getSchoolCounts(school.id).studentsCount}
                                </span>{" "}
                                students
                              </div>
                              <div>
                                <span className="font-medium text-foreground">
                                  {getSchoolCounts(school.id).teachersCount}
                                </span>{" "}
                                teachers
                              </div>
                              <div className="hidden md:block">{school.email}</div>
                              <div className="hidden md:block">
                                {school.status === "pending"
                                  ? "Not activated"
                                  : `Expires: ${school.subscriptionEndDate}`}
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
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedSchool(school)
                                  setShowDetailsDialog(true)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details & Usage
                              </DropdownMenuItem>
                              {school.status === "pending" && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedSchool(school)
                                    setShowActivateDialog(true)
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Activate School
                                </DropdownMenuItem>
                              )}
                              {school.status === "active" && (
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleSuspendSchool(school)}
                                >
                                  <Ban className="h-4 w-4 mr-2" />
                                  Suspend School
                                </DropdownMenuItem>
                              )}
                              {school.status === "suspended" && (
                                <DropdownMenuItem onClick={() => handleReactivateSchool(school)}>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Reactivate School
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>{t("recentActivity")}</CardTitle>
            <CardDescription>Latest system activities and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 pb-3 border-b border-border last:border-0">
                <div className="h-2 w-2 rounded-full bg-accent mt-2" />
                <div className="flex-1">
                  <p className="text-sm font-medium">New school registered</p>
                  <p className="text-xs text-muted-foreground">Kismayo Learning Center joined the platform</p>
                  <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 pb-3 border-b border-border last:border-0">
                <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Subscription renewed</p>
                  <p className="text-xs text-muted-foreground">Mogadishu International School renewed for 1 year</p>
                  <p className="text-xs text-muted-foreground mt-1">5 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 pb-3 border-b border-border last:border-0">
                <div className="h-2 w-2 rounded-full bg-destructive mt-2" />
                <div className="flex-1">
                  <p className="text-sm font-medium">School suspended</p>
                  <p className="text-xs text-muted-foreground">Baidoa Education Institute suspended for non-payment</p>
                  <p className="text-xs text-muted-foreground mt-1">1 day ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add School Dialog */}
      <Dialog open={showAddSchoolDialog} onOpenChange={setShowAddSchoolDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("addSchool")}</DialogTitle>
            <DialogDescription>Manually register a new school and create admin credentials</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="school-name">{t("name")} *</Label>
                <Input
                  id="school-name"
                  placeholder="School name"
                  value={newSchool.name}
                  onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-email">{t("email")} *</Label>
                <Input
                  id="school-email"
                  type="email"
                  placeholder="school@example.com"
                  value={newSchool.email}
                  onChange={(e) => setNewSchool({ ...newSchool, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-phone">{t("phone")}</Label>
                <Input
                  id="school-phone"
                  placeholder="+252 61 234 5678"
                  value={newSchool.phone}
                  onChange={(e) => setNewSchool({ ...newSchool, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-address">{t("address")}</Label>
                <Input
                  id="school-address"
                  placeholder="City, Region"
                  value={newSchool.address}
                  onChange={(e) => setNewSchool({ ...newSchool, address: e.target.value })}
                />
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium mb-3">Admin Login Credentials</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-admin-email">Admin {t("email")} *</Label>
                  <Input
                    id="new-admin-email"
                    type="email"
                    placeholder="admin@school.com"
                    value={newSchool.adminEmail}
                    onChange={(e) => setNewSchool({ ...newSchool, adminEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-admin-password">Admin {t("password")} *</Label>
                  <Input
                    id="new-admin-password"
                    type="text"
                    placeholder="Create password"
                    value={newSchool.adminPassword}
                    onChange={(e) => setNewSchool({ ...newSchool, adminPassword: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-muted p-3 rounded-lg text-sm">
              <p className="text-muted-foreground">
                The school will be created with <strong>Active</strong> status and a <strong>30-day trial</strong>{" "}
                subscription.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddSchoolDialog(false)}>
              {t("cancel")}
            </Button>
            <Button
              onClick={handleAddSchool}
              disabled={!newSchool.name || !newSchool.email || !newSchool.adminEmail || !newSchool.adminPassword}
            >
              {t("addSchool")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activate School Dialog */}
      <Dialog open={showActivateDialog} onOpenChange={setShowActivateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Activate School</DialogTitle>
            <DialogDescription>
              Create login credentials for {selectedSchool?.name}. The school admin will use these to access their
              dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@school.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Admin Password</Label>
              <Input
                id="admin-password"
                type="text"
                placeholder="Create a secure password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <div className="bg-muted p-3 rounded-lg text-sm">
              <p className="font-medium mb-1">School Information:</p>
              <p className="text-muted-foreground">Name: {selectedSchool?.name}</p>
              <p className="text-muted-foreground">Contact: {selectedSchool?.email}</p>
              <p className="text-muted-foreground">Phone: {selectedSchool?.phone}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowActivateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleActivateSchool} disabled={!adminEmail || !adminPassword}>
              Activate School
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedSchool?.name}</DialogTitle>
            <DialogDescription>School details and usage statistics</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <Badge variant={getStatusVariant(selectedSchool?.status || "")} className="mt-1">
                  {selectedSchool?.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Subscription</p>
                <p className="text-sm mt-1">{selectedSchool?.subscriptionStatus}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-sm mt-1">{selectedSchool?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                <p className="text-sm mt-1">{selectedSchool?.phone}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Address</p>
                <p className="text-sm mt-1">{selectedSchool?.address}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Created</p>
                <p className="text-sm mt-1">{selectedSchool?.createdAt}</p>
              </div>
            </div>

            {/* Login Credentials (if active) */}
            {selectedSchool?.status !== "pending" && (
              <div className="border border-border rounded-lg p-4 bg-muted/50">
                <h4 className="font-medium mb-3">Login Credentials</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Admin Email</p>
                    <p className="text-sm mt-1 font-mono">{selectedSchool?.adminEmail || "Not set"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Admin Password</p>
                    <p className="text-sm mt-1 font-mono">{selectedSchool?.adminPassword || "Not set"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Usage Statistics */}
            {selectedSchool?.status === "active" && (
              <div className="space-y-4">
                <h4 className="font-medium">Usage Statistics</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Students
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedSchoolCounts?.studentsCount || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Teachers
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedSchoolCounts?.teachersCount || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Logins
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedSchool?.totalLogins || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Last: {selectedSchool?.lastLoginDate || "Never"}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <HardDrive className="h-4 w-4" />
                        Storage
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedSchool?.storageUsed || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">MB used</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowDetailsDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditReminderDialog} onOpenChange={setShowEditReminderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("editReminder")}</DialogTitle>
            <DialogDescription>Edit the payment reminder message</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reminder-message">{t("reminderMessage")}</Label>
              <Textarea
                id="reminder-message"
                value={editedMessage}
                onChange={(e) => setEditedMessage(e.target.value)}
                rows={4}
                placeholder="Enter reminder message..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditReminderDialog(false)}>
              {t("cancel")}
            </Button>
            <Button onClick={handleEditReminder} disabled={!editedMessage}>
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
