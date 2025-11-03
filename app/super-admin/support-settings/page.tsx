"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Save, ArrowLeft } from "lucide-react"
import { useEffect, useState } from "react"
import type { SupportSettings } from "@/lib/types"
import { useLanguage } from "@/lib/auth-context"
import Link from "next/link"

export default function SupportSettingsPage() {
  const [settings, setSettings] = useState<SupportSettings | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = () => {
    const saved = localStorage.getItem("ikaabe_support_settings")
    if (saved) {
      setSettings(JSON.parse(saved))
    } else {
      // Default settings
      const defaultSettings: SupportSettings = {
        id: "support-1",
        whatsappNumber: "0617222842",
        phoneNumber: "0612268088",
        supportEmail: "support@ikaabe.com",
        infoEmail: "info@ikaabe.com",
        welcomeMessage: "We are here to help you 24/7. Feel free to reach out anytime!",
        updatedAt: new Date().toISOString(),
        updatedBy: "super-admin",
      }
      setSettings(defaultSettings)
    }
  }

  const handleSave = () => {
    if (!settings) return

    setIsSaving(true)
    const updatedSettings = {
      ...settings,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem("ikaabe_support_settings", JSON.stringify(updatedSettings))
    setTimeout(() => {
      setIsSaving(false)
      alert(t("messageSent"))
    }, 500)
  }

  if (!settings) return null

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Link href="/super-admin">
        <Button variant="ghost" className="gap-2 mb-4">
          <ArrowLeft className="h-4 w-4" />
          {t("dashboard")}
        </Button>
      </Link>

      <div>
        <h1 className="font-bold text-3xl">{t("supportSettings")}</h1>
        <p className="text-muted-foreground">{t("editSupportSettings")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("contactInformation")}</CardTitle>
          <CardDescription>{t("contactFormDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="whatsapp">{t("whatsappNumber")}</Label>
            <Input
              id="whatsapp"
              placeholder="0617222842"
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phone">{t("phoneNumber")}</Label>
            <Input
              id="phone"
              placeholder="0612268088"
              value={settings.phoneNumber}
              onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="supportEmail">{t("supportEmail")}</Label>
            <Input
              id="supportEmail"
              type="email"
              placeholder="support@ikaabe.com"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="infoEmail">{t("infoEmail")}</Label>
            <Input
              id="infoEmail"
              type="email"
              placeholder="info@ikaabe.com"
              value={settings.infoEmail}
              onChange={(e) => setSettings({ ...settings, infoEmail: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="welcomeMessage">{t("welcomeMessage")}</Label>
            <Textarea
              id="welcomeMessage"
              placeholder={t("weAreHere")}
              value={settings.welcomeMessage}
              onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
              rows={4}
            />
          </div>

          <Button onClick={handleSave} className="gap-2" disabled={isSaving}>
            <Save className="h-4 w-4" />
            {t("settings")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
