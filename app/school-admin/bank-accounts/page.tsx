"use client"

import { useAuth } from "@/lib/auth-context"
import { useState, useEffect } from "react"
import type { BankAccount } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Building2, CreditCard, Star, ArrowLeft } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"

export default function BankAccountsPage() {
  const { user, t } = useAuth()
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null)
  const [formData, setFormData] = useState({
    bankName: "",
    accountNumber: "",
    accountHolderName: "",
    accountType: "checking" as "checking" | "savings" | "business",
    branch: "",
    swiftCode: "",
    iban: "",
    currency: "USD",
    balance: "",
    notes: "",
  })

  // Load bank accounts from localStorage
  useEffect(() => {
    if (user?.schoolId) {
      const savedAccounts = localStorage.getItem(`ikaabe_bank_accounts_${user.schoolId}`)
      if (savedAccounts) {
        setAccounts(JSON.parse(savedAccounts))
      }
    }
  }, [user])

  const handleAddAccount = () => {
    if (!user?.schoolId || !formData.bankName || !formData.accountNumber || !formData.accountHolderName) return

    const newAccount: BankAccount = {
      id: `account-${Date.now()}`,
      schoolId: user.schoolId,
      bankName: formData.bankName,
      accountNumber: formData.accountNumber,
      accountHolderName: formData.accountHolderName,
      accountType: formData.accountType,
      branch: formData.branch,
      swiftCode: formData.swiftCode,
      iban: formData.iban,
      currency: formData.currency,
      balance: Number.parseFloat(formData.balance) || 0,
      status: "active",
      isPrimary: accounts.length === 0, // First account is primary by default
      notes: formData.notes,
      createdAt: new Date().toISOString(),
    }

    const updatedAccounts = [...accounts, newAccount]
    setAccounts(updatedAccounts)
    localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))

    // Reset form
    setFormData({
      bankName: "",
      accountNumber: "",
      accountHolderName: "",
      accountType: "checking",
      branch: "",
      swiftCode: "",
      iban: "",
      currency: "USD",
      balance: "",
      notes: "",
    })
    setIsAddDialogOpen(false)
  }

  const handleEditAccount = () => {
    if (!user?.schoolId || !selectedAccount) return

    const updatedAccounts = accounts.map((a) =>
      a.id === selectedAccount.id
        ? {
            ...a,
            bankName: formData.bankName,
            accountNumber: formData.accountNumber,
            accountHolderName: formData.accountHolderName,
            accountType: formData.accountType,
            branch: formData.branch,
            swiftCode: formData.swiftCode,
            iban: formData.iban,
            currency: formData.currency,
            balance: Number.parseFloat(formData.balance) || 0,
            notes: formData.notes,
          }
        : a,
    )

    setAccounts(updatedAccounts)
    localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))
    setIsEditDialogOpen(false)
    setSelectedAccount(null)
  }

  const handleDeleteAccount = (accountId: string) => {
    if (!user?.schoolId) return
    if (!confirm(t("confirmRemove"))) return

    const updatedAccounts = accounts.filter((a) => a.id !== accountId)
    setAccounts(updatedAccounts)
    localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))
  }

  const handleSetPrimary = (accountId: string) => {
    if (!user?.schoolId) return

    const updatedAccounts = accounts.map((a) => ({
      ...a,
      isPrimary: a.id === accountId,
    }))

    setAccounts(updatedAccounts)
    localStorage.setItem(`ikaabe_bank_accounts_${user.schoolId}`, JSON.stringify(updatedAccounts))
  }

  const openEditDialog = (account: BankAccount) => {
    setSelectedAccount(account)
    setFormData({
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountHolderName: account.accountHolderName,
      accountType: account.accountType,
      branch: account.branch || "",
      swiftCode: account.swiftCode || "",
      iban: account.iban || "",
      currency: account.currency,
      balance: account.balance?.toString() || "",
      notes: account.notes || "",
    })
    setIsEditDialogOpen(true)
  }

  const activeAccounts = accounts.filter((a) => a.status === "active")
  const primaryAccount = accounts.find((a) => a.isPrimary)

  return (
    <div className="p-6 space-y-6">
      <Link href="/school-admin">
        <Button variant="ghost" size="sm" className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToDashboard")}
        </Button>
      </Link>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t("bankAccounts")}</h1>
          <p className="text-muted-foreground">{t("bankAccountDetails")}</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t("addBankAccount")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("addBankAccount")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("bankName")} *</Label>
                  <Input
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="e.g., Dahabshiil Bank"
                  />
                </div>
                <div>
                  <Label>{t("accountNumber")} *</Label>
                  <Input
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    placeholder="1234567890"
                  />
                </div>
              </div>

              <div>
                <Label>{t("accountHolderName")} *</Label>
                <Input
                  value={formData.accountHolderName}
                  onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                  placeholder={t("accountHolderName")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("accountType")}</Label>
                  <Select
                    value={formData.accountType}
                    onValueChange={(value: "checking" | "savings" | "business") =>
                      setFormData({ ...formData, accountType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="checking">{t("checking")}</SelectItem>
                      <SelectItem value="savings">{t("savings")}</SelectItem>
                      <SelectItem value="business">{t("business")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("currency")}</Label>
                  <Input
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    placeholder="USD, SOS, etc."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("branch")}</Label>
                  <Input
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    placeholder={t("branch")}
                  />
                </div>
                <div>
                  <Label>{t("balance")}</Label>
                  <Input
                    type="number"
                    value={formData.balance}
                    onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("swiftCode")}</Label>
                  <Input
                    value={formData.swiftCode}
                    onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                    placeholder="SWIFT/BIC"
                  />
                </div>
                <div>
                  <Label>{t("iban")}</Label>
                  <Input
                    value={formData.iban}
                    onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                    placeholder="IBAN"
                  />
                </div>
              </div>

              <div>
                <Label>{t("notes")}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t("notes")}
                  rows={3}
                />
              </div>

              <Button onClick={handleAddAccount} className="w-full">
                {t("addBankAccount")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Primary Account Card */}
      {primaryAccount && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-primary text-primary" />
                  {t("primaryAccount")}
                </CardTitle>
                <CardDescription>{primaryAccount.bankName}</CardDescription>
              </div>
              <Badge variant="default">{t("active")}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">{primaryAccount.accountHolderName}</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="font-mono">{primaryAccount.accountNumber}</span>
            </div>
            <div className="text-sm">
              <span className="font-semibold">{t("accountType")}:</span> {t(primaryAccount.accountType)}
            </div>
            {primaryAccount.balance !== undefined && (
              <div className="text-lg font-bold">
                {t("balance")}: {primaryAccount.currency} {primaryAccount.balance.toLocaleString()}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* All Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{t("noBankAccountsAvailable")}</p>
            </CardContent>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account.id} className={account.isPrimary ? "border-primary" : ""}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {account.isPrimary && <Star className="h-4 w-4 fill-primary text-primary" />}
                      {account.bankName}
                    </CardTitle>
                    <CardDescription>{account.accountHolderName}</CardDescription>
                  </div>
                  <Badge variant={account.status === "active" ? "default" : "secondary"}>{t(account.status)}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono">{account.accountNumber}</span>
                </div>
                <div className="text-sm">
                  <span className="font-semibold">{t("accountType")}:</span> {t(account.accountType)}
                </div>
                {account.branch && (
                  <div className="text-sm">
                    <span className="font-semibold">{t("branch")}:</span> {account.branch}
                  </div>
                )}
                {account.balance !== undefined && (
                  <div className="text-sm font-semibold">
                    {t("balance")}: {account.currency} {account.balance.toLocaleString()}
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  {!account.isPrimary && (
                    <Button variant="outline" size="sm" onClick={() => handleSetPrimary(account.id)} className="flex-1">
                      <Star className="h-4 w-4 mr-1" />
                      {t("setPrimary")}
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(account)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteAccount(account.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("editBankAccount")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("bankName")} *</Label>
                <Input
                  value={formData.bankName}
                  onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  placeholder="e.g., Dahabshiil Bank"
                />
              </div>
              <div>
                <Label>{t("accountNumber")} *</Label>
                <Input
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  placeholder="1234567890"
                />
              </div>
            </div>

            <div>
              <Label>{t("accountHolderName")} *</Label>
              <Input
                value={formData.accountHolderName}
                onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                placeholder={t("accountHolderName")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("accountType")}</Label>
                <Select
                  value={formData.accountType}
                  onValueChange={(value: "checking" | "savings" | "business") =>
                    setFormData({ ...formData, accountType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="checking">{t("checking")}</SelectItem>
                    <SelectItem value="savings">{t("savings")}</SelectItem>
                    <SelectItem value="business">{t("business")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("currency")}</Label>
                <Input
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  placeholder="USD, SOS, etc."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("branch")}</Label>
                <Input
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  placeholder={t("branch")}
                />
              </div>
              <div>
                <Label>{t("balance")}</Label>
                <Input
                  type="number"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t("swiftCode")}</Label>
                <Input
                  value={formData.swiftCode}
                  onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                  placeholder="SWIFT/BIC"
                />
              </div>
              <div>
                <Label>{t("iban")}</Label>
                <Input
                  value={formData.iban}
                  onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                  placeholder="IBAN"
                />
              </div>
            </div>

            <div>
              <Label>{t("notes")}</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder={t("notes")}
                rows={3}
              />
            </div>

            <Button onClick={handleEditAccount} className="w-full">
              {t("save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
