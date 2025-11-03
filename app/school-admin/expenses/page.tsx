"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Receipt, Search, DollarSign, Calendar, FileText } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import type { Expense, BankAccount, BankTransaction } from "@/lib/types"

export default function ExpensesPage() {
  const { user, t } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    category: "utilities" as Expense["category"],
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "cash" as string, // Changed to string to support bank account IDs
    receipt: "",
    notes: "",
  })

  useEffect(() => {
    if (user?.schoolId) {
      loadExpenses()
      loadBankAccounts()
    }
  }, [user?.schoolId])

  const loadExpenses = () => {
    if (!user?.schoolId) return
    const saved = localStorage.getItem(`ikaabe_expenses_${user.schoolId}`)
    if (saved) {
      setExpenses(JSON.parse(saved))
    }
  }

  const loadBankAccounts = () => {
    if (!user?.schoolId) return
    const saved = localStorage.getItem(`ikaabe_bank_accounts_${user.schoolId}`)
    if (saved) {
      setBankAccounts(JSON.parse(saved))
    }
  }

  const handleAddExpense = () => {
    if (!user?.schoolId || !formData.amount || !formData.description) return

    const isBankPayment = bankAccounts.some((acc) => acc.id === formData.paymentMethod)
    const bankAccountId = isBankPayment ? formData.paymentMethod : undefined
    const paymentMethodType = isBankPayment ? "bank_transfer" : (formData.paymentMethod as Expense["paymentMethod"])

    const newExpense: Expense = {
      id: `expense-${Date.now()}`,
      schoolId: user.schoolId,
      category: formData.category,
      amount: Number.parseFloat(formData.amount),
      description: formData.description,
      date: formData.date,
      paymentMethod: paymentMethodType,
      bankAccountId: bankAccountId,
      receipt: formData.receipt || undefined,
      status: "paid",
      notes: formData.notes || undefined,
      createdAt: new Date().toISOString(),
    }

    const updatedExpenses = [...expenses, newExpense]
    setExpenses(updatedExpenses)
    localStorage.setItem(`ikaabe_expenses_${user.schoolId}`, JSON.stringify(updatedExpenses))

    if (isBankPayment && bankAccountId) {
      const bankAccount = bankAccounts.find((acc) => acc.id === bankAccountId)
      if (bankAccount && bankAccount.balance !== undefined) {
        const previousBalance = bankAccount.balance
        const newBalance = previousBalance - Number.parseFloat(formData.amount)

        // Update bank account balance
        const updatedAccounts = bankAccounts.map((acc) =>
          acc.id === bankAccountId ? { ...acc, balance: newBalance } : acc,
        )
        setBankAccounts(updatedAccounts)
        localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))

        // Create transaction record
        const transaction: BankTransaction = {
          id: `trans-${Date.now()}`,
          schoolId: user.schoolId,
          bankAccountId: bankAccountId,
          type: "expense",
          amount: Number.parseFloat(formData.amount),
          description: formData.description,
          category: formData.category,
          date: formData.date,
          reference: formData.receipt,
          relatedId: newExpense.id,
          relatedType: "expense",
          performedBy: user.id,
          performedByName: user.name,
          previousBalance,
          newBalance,
          notes: formData.notes,
          createdAt: new Date().toISOString(),
        }

        const savedTransactions = localStorage.getItem(`ikaabe_bank_transactions_${user.schoolId}`)
        const transactions = savedTransactions ? JSON.parse(savedTransactions) : []
        transactions.push(transaction)
        localStorage.setItem(`ikaabe_bank_transactions_${user.schoolId}`, JSON.stringify(transactions))
      }
    }

    setIsAddDialogOpen(false)
    setFormData({
      category: "utilities",
      amount: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
      paymentMethod: "cash",
      receipt: "",
      notes: "",
    })
  }

  const filteredExpenses = expenses.filter(
    (expense) =>
      expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const currentMonth = new Date().toISOString().slice(0, 7)
  const monthlyExpenses = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/school-admin">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("backToDashboard")}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-bold text-3xl">{t("expenses")}</h1>
          <p className="text-muted-foreground">{t("expenseDetails")}</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("addExpense")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("addExpense")}</DialogTitle>
              <DialogDescription>{t("expenseDetails")}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="category">{t("expenseCategory")}</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: Expense["category"]) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utilities">{t("utilities")}</SelectItem>
                    <SelectItem value="supplies">{t("supplies")}</SelectItem>
                    <SelectItem value="maintenance">{t("maintenance")}</SelectItem>
                    <SelectItem value="salaries">{t("salaries")}</SelectItem>
                    <SelectItem value="transport">{t("transport")}</SelectItem>
                    <SelectItem value="other">{t("other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="amount">{t("expenseAmount")}</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">{t("description")}</Label>
                <Textarea
                  id="description"
                  placeholder={t("description")}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="date">{t("expenseDate")}</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="paymentMethod">{t("paymentMethod")}</Label>
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">{t("cash")}</SelectItem>
                    <SelectItem value="check">{t("check")}</SelectItem>
                    {bankAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.bankName} - {account.accountNumber} (${account.balance?.toFixed(2) || "0.00"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="receipt">{t("receiptNumber")}</Label>
                <Input
                  id="receipt"
                  placeholder={t("receiptNumber")}
                  value={formData.receipt}
                  onChange={(e) => setFormData({ ...formData, receipt: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">{t("notes")}</Label>
                <Textarea
                  id="notes"
                  placeholder={t("notes")}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                {t("cancel")}
              </Button>
              <Button onClick={handleAddExpense}>{t("addExpense")}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("totalExpenses")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">${totalExpenses.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("monthlyExpenses")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">${monthlyExpenses.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("expenseList")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{expenses.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("search")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredExpenses.map((expense) => (
              <Card key={expense.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-base">{expense.description}</CardTitle>
                        <CardDescription className="text-sm">{t(expense.category)}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{t("expenseAmount")}</span>
                    <span className="font-semibold">${expense.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{t("date")}</span>
                    <span className="text-sm">{new Date(expense.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{t("paymentMethod")}</span>
                    <Badge variant="outline">{t(expense.paymentMethod.replace("_", ""))}</Badge>
                  </div>
                  {expense.receipt && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("receipt")}</span>
                      <span className="text-sm">{expense.receipt}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
