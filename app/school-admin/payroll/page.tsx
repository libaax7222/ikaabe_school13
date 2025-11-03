"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, DollarSign, Clock, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react"
import type { PayrollRecord, Teacher, Staff, BankAccount, BankTransaction } from "@/lib/types"
import Link from "next/link"

export default function PayrollPage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [staff, setStaff] = useState<Staff[]>([])
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [filterMonth, setFilterMonth] = useState<string>(new Date().toISOString().slice(0, 7))
  const [selectedEmployeeType, setSelectedEmployeeType] = useState<"teacher" | "staff">("teacher")
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("")
  const [baseSalary, setBaseSalary] = useState<string>("")

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login")
      } else if (user.role !== "school_admin") {
        router.push("/")
      }
    }
  }, [user, router, isLoading])

  useEffect(() => {
    if (user?.schoolId) {
      const storedPayrolls = localStorage.getItem(`ikaabe_payroll_${user.schoolId}`)
      if (storedPayrolls) {
        setPayrolls(JSON.parse(storedPayrolls))
      }

      const storedTeachers = localStorage.getItem(`ikaabe_teachers_${user.schoolId}`)
      if (storedTeachers) {
        setTeachers(JSON.parse(storedTeachers))
      }

      const storedStaff = localStorage.getItem(`ikaabe_staff_${user.schoolId}`)
      if (storedStaff) {
        setStaff(JSON.parse(storedStaff))
      }

      const storedBankAccounts = localStorage.getItem(`ikaabe_bank_accounts_${user.schoolId}`)
      if (storedBankAccounts) {
        const accounts = JSON.parse(storedBankAccounts)
        setBankAccounts(accounts)
        const primaryAccount = accounts.find((a: BankAccount) => a.isPrimary)
        if (primaryAccount) {
          setSelectedBankAccount(primaryAccount.id)
        }
      }
    }
  }, [user])

  useEffect(() => {
    if (selectedEmployeeId) {
      if (selectedEmployeeType === "teacher") {
        const teacher = teachers.find((t) => t.id === selectedEmployeeId)
        if (teacher?.salary) {
          setBaseSalary(teacher.salary.toString())
        } else {
          setBaseSalary("")
        }
      } else {
        const staffMember = staff.find((s) => s.id === selectedEmployeeId)
        if (staffMember?.salary) {
          setBaseSalary(staffMember.salary.toString())
        } else {
          setBaseSalary("")
        }
      }
    }
  }, [selectedEmployeeId, selectedEmployeeType])

  if (isLoading || !user) return null

  const schoolTeachers = teachers.filter((t) => t.schoolId === user.schoolId)
  const schoolStaff = staff.filter((s) => s.schoolId === user.schoolId)
  const activeAccounts = bankAccounts.filter((a) => a.status === "active")

  const handleAddPayroll = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const baseSalaryValue = Number.parseFloat(formData.get("baseSalary") as string)
    const bonuses = Number.parseFloat(formData.get("bonuses") as string) || 0
    const deductions = Number.parseFloat(formData.get("deductions") as string) || 0
    const netSalary = baseSalaryValue + bonuses - deductions

    const employeeId = formData.get("employeeId") as string
    const employeeType = formData.get("employeeType") as "teacher" | "staff"

    let employeeName = ""
    if (employeeType === "teacher") {
      const teacher = schoolTeachers.find((t) => t.id === employeeId)
      employeeName = teacher?.name || ""
    } else {
      const staffMember = schoolStaff.find((s) => s.id === employeeId)
      employeeName = staffMember?.name || ""
    }

    const newPayroll: PayrollRecord = {
      id: Date.now().toString(),
      schoolId: user.schoolId!,
      employeeId,
      employeeType,
      employeeName,
      baseSalary: baseSalaryValue,
      bonuses,
      deductions,
      netSalary,
      paymentDate: formData.get("paymentDate") as string,
      paymentMethod: formData.get("paymentMethod") as any,
      status: "pending",
      month: formData.get("month") as string,
      notes: formData.get("notes") as string,
      createdAt: new Date().toISOString(),
    }

    const updatedPayrolls = [...payrolls, newPayroll]
    setPayrolls(updatedPayrolls)
    localStorage.setItem(`ikaabe_payroll_${user.schoolId}`, JSON.stringify(updatedPayrolls))
    setIsAddDialogOpen(false)
    setSelectedEmployeeId("")
    setBaseSalary("")
  }

  const handleMarkAsPaid = (payrollId: string) => {
    if (!selectedBankAccount) {
      alert(t("selectBankAccount"))
      return
    }

    const payroll = payrolls.find((p) => p.id === payrollId)
    if (!payroll) return

    const bankAccount = bankAccounts.find((a) => a.id === selectedBankAccount)
    if (!bankAccount) return

    const currentBalance = bankAccount.balance || 0
    if (currentBalance < payroll.netSalary) {
      alert(t("insufficientBalance"))
      return
    }

    const updatedPayrolls = payrolls.map((p) => (p.id === payrollId ? { ...p, status: "paid" as const } : p))
    setPayrolls(updatedPayrolls)
    localStorage.setItem(`ikaabe_payroll_${user.schoolId}`, JSON.stringify(updatedPayrolls))

    const newBalance = currentBalance - payroll.netSalary
    const updatedAccounts = bankAccounts.map((a) => (a.id === selectedBankAccount ? { ...a, balance: newBalance } : a))
    setBankAccounts(updatedAccounts)
    localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))

    const transaction: BankTransaction = {
      id: `txn-${Date.now()}`,
      schoolId: user.schoolId!,
      bankAccountId: selectedBankAccount,
      type: "salary_payment",
      amount: payroll.netSalary,
      description: `Salary payment for ${payroll.employeeName} - ${payroll.month}`,
      category: "Salary",
      date: new Date().toISOString(),
      reference: `PAY-${payrollId}`,
      relatedId: payrollId,
      relatedType: "payroll",
      performedBy: user.id,
      performedByName: user.name,
      previousBalance: currentBalance,
      newBalance: newBalance,
      notes: payroll.notes,
      createdAt: new Date().toISOString(),
    }

    const existingTransactions = localStorage.getItem(`ikaabe_transactions_${user.schoolId}`)
    const transactions = existingTransactions ? JSON.parse(existingTransactions) : []
    transactions.push(transaction)
    localStorage.setItem(`ikaabe_transactions_${user.schoolId}`, JSON.stringify(transactions))

    alert(t("balanceUpdated"))
  }

  const filteredPayrolls = payrolls.filter((p) => p.month === filterMonth)
  const totalPayroll = filteredPayrolls.reduce((sum, p) => sum + p.netSalary, 0)
  const pendingPayments = filteredPayrolls.filter((p) => p.status === "pending").length
  const paidPayments = filteredPayrolls.filter((p) => p.status === "paid").length

  return (
    <div className="space-y-6 mt-8">
      <Link
        href="/school-admin"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToDashboard")}
      </Link>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalPayroll")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPayroll.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">For {filterMonth}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("pendingPayments")}</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingPayments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("paidPayments")}</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidPayments}</div>
          </CardContent>
        </Card>
      </div>

      {activeAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t("selectBankAccount")}</CardTitle>
            <CardDescription>Select which bank account to use for salary payments</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedBankAccount} onValueChange={setSelectedBankAccount}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectBankAccount")} />
              </SelectTrigger>
              <SelectContent>
                {activeAccounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.bankName} - {account.accountNumber} ({account.currency}{" "}
                    {account.balance?.toLocaleString() || 0})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Payroll List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>{t("payroll")}</CardTitle>
              <CardDescription>Manage staff and teacher salaries</CardDescription>
            </div>
            <div className="flex gap-2">
              <Input
                type="month"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="w-[180px]"
              />
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    {t("addPayroll")}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{t("addPayroll")}</DialogTitle>
                    <DialogDescription>Add a new payroll record</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddPayroll} className="space-y-4">
                    <div>
                      <Label htmlFor="employeeType">Employee Type *</Label>
                      <Select
                        name="employeeType"
                        required
                        value={selectedEmployeeType}
                        onValueChange={(value: "teacher" | "staff") => {
                          setSelectedEmployeeType(value)
                          setSelectedEmployeeId("")
                          setBaseSalary("")
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="teacher">{t("teachers")}</SelectItem>
                          <SelectItem value="staff">{t("staff")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="employeeId">Employee *</Label>
                      <Select
                        name="employeeId"
                        required
                        value={selectedEmployeeId}
                        onValueChange={setSelectedEmployeeId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select employee" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedEmployeeType === "teacher" ? (
                            <>
                              {schoolTeachers.length === 0 ? (
                                <div className="p-2 text-sm text-muted-foreground text-center">
                                  No teachers available
                                </div>
                              ) : (
                                schoolTeachers.map((teacher) => (
                                  <SelectItem key={teacher.id} value={teacher.id}>
                                    {teacher.name}
                                    {teacher.salary && ` - $${teacher.salary}`}
                                  </SelectItem>
                                ))
                              )}
                            </>
                          ) : (
                            <>
                              {schoolStaff.length === 0 ? (
                                <div className="p-2 text-sm text-muted-foreground text-center">No staff available</div>
                              ) : (
                                schoolStaff.map((staffMember) => (
                                  <SelectItem key={staffMember.id} value={staffMember.id}>
                                    {staffMember.name} - {staffMember.position} - ${staffMember.salary}
                                  </SelectItem>
                                ))
                              )}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="month">{t("month")} *</Label>
                      <Input type="month" name="month" required defaultValue={filterMonth} />
                    </div>
                    <div>
                      <Label htmlFor="baseSalary">{t("baseSalary")} *</Label>
                      <Input
                        type="number"
                        name="baseSalary"
                        step="0.01"
                        required
                        value={baseSalary}
                        onChange={(e) => setBaseSalary(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="bonuses">{t("bonuses")}</Label>
                      <Input type="number" name="bonuses" step="0.01" defaultValue="0" />
                    </div>
                    <div>
                      <Label htmlFor="deductions">{t("deductions")}</Label>
                      <Input type="number" name="deductions" step="0.01" defaultValue="0" />
                    </div>
                    <div>
                      <Label htmlFor="paymentDate">{t("paymentDate")} *</Label>
                      <Input type="date" name="paymentDate" required />
                    </div>
                    <div>
                      <Label htmlFor="paymentMethod">{t("paymentMethod")} *</Label>
                      <Select name="paymentMethod" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeAccounts.length > 0 && (
                            <>
                              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                                Bank Accounts
                              </div>
                              {activeAccounts.map((account) => (
                                <SelectItem key={account.id} value={`bank_${account.id}`}>
                                  {account.bankName} - {account.accountNumber} ({account.currency}{" "}
                                  {account.balance?.toLocaleString() || 0})
                                </SelectItem>
                              ))}
                              <div className="my-1 border-t" />
                            </>
                          )}
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Other Methods</div>
                          <SelectItem value="cash">{t("cash")}</SelectItem>
                          <SelectItem value="check">{t("check")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Input type="text" name="notes" />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAddDialogOpen(false)
                          setSelectedEmployeeId("")
                          setBaseSalary("")
                        }}
                      >
                        {t("cancel")}
                      </Button>
                      <Button type="submit" disabled={schoolTeachers.length === 0 && schoolStaff.length === 0}>
                        {t("save")}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeAccounts.length === 0 && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-semibold">No bank accounts available</p>
                <p>Please add a bank account to process salary payments.</p>
              </div>
            </div>
          )}
          <div className="space-y-3">
            {filteredPayrolls.map((payroll) => (
              <div key={payroll.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{payroll.employeeName}</h3>
                    <p className="text-sm text-muted-foreground">
                      {payroll.month} • {t(payroll.employeeType)}
                    </p>
                  </div>
                  <Badge variant={payroll.status === "paid" ? "default" : "secondary"}>
                    {t(payroll.status as any)}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-muted-foreground">{t("baseSalary")}:</span>
                    <span className="font-medium ml-2">${payroll.baseSalary.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("bonuses")}:</span>
                    <span className="font-medium ml-2">${payroll.bonuses.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("deductions")}:</span>
                    <span className="font-medium ml-2">${payroll.deductions.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("netSalary")}:</span>
                    <span className="font-medium ml-2">${payroll.netSalary.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("paymentDate")}:</span>
                    <span className="font-medium ml-2">{payroll.paymentDate}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("paymentMethod")}:</span>
                    <span className="font-medium ml-2">{t(payroll.paymentMethod as any)}</span>
                  </div>
                </div>
                {payroll.status === "pending" && (
                  <Button
                    size="sm"
                    onClick={() => handleMarkAsPaid(payroll.id)}
                    disabled={!selectedBankAccount || activeAccounts.length === 0}
                  >
                    {t("markAsPaid")}
                  </Button>
                )}
              </div>
            ))}
            {filteredPayrolls.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No payroll records for this month</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
