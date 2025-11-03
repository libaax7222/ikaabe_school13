"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Phone, Mail, MessageSquare, Send } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import type { SupportSettings } from "@/lib/types"

export default function SupportPage() {
  const { t } = useAuth()
  const [supportSettings, setSupportSettings] = useState<SupportSettings | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadSupportSettings()
  }, [])

  const loadSupportSettings = () => {
    const saved = localStorage.getItem("ikaabe_support_settings")
    if (saved) {
      setSupportSettings(JSON.parse(saved))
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
        updatedBy: "system",
      }
      setSupportSettings(defaultSettings)
      localStorage.setItem("ikaabe_support_settings", JSON.stringify(defaultSettings))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) return

    setIsSubmitting(true)
    // Simulate sending message
    setTimeout(() => {
      alert(t("messageSent"))
      setFormData({ name: "", email: "", message: "" })
      setIsSubmitting(false)
    }, 1000)
  }

  if (!supportSettings) return null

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

      <div>
        <h1 className="font-bold text-3xl">{t("support")}</h1>
        <p className="text-muted-foreground">{t("contactUs")}</p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <p className="text-center font-medium text-lg">{supportSettings.welcomeMessage}</p>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("contactInformation")}</CardTitle>
            <CardDescription>{t("contactUs")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <MessageSquare className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">{t("whatsapp")}</p>
                <a
                  href={`https://wa.me/${supportSettings.whatsappNumber.replace(/\D/g, "")}`}
                  className="text-sm text-primary hover:underline"
                >
                  {supportSettings.whatsappNumber}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <Phone className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">{t("call")}</p>
                <a href={`tel:${supportSettings.phoneNumber}`} className="text-sm text-primary hover:underline">
                  {supportSettings.phoneNumber}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">{t("supportEmail")}</p>
                <a href={`mailto:${supportSettings.supportEmail}`} className="text-sm text-primary hover:underline">
                  {supportSettings.supportEmail}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">{t("infoEmail")}</p>
                <a href={`mailto:${supportSettings.infoEmail}`} className="text-sm text-primary hover:underline">
                  {supportSettings.infoEmail}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("contactFormTitle")}</CardTitle>
            <CardDescription>{t("contactFormDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">{t("yourName")}</Label>
                <Input
                  id="name"
                  placeholder={t("yourName")}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">{t("yourEmail")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("yourEmail")}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="message">{t("yourMessage")}</Label>
                <Textarea
                  id="message"
                  placeholder={t("yourMessage")}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={5}
                  required
                />
              </div>

              <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
                <Send className="h-4 w-4" />
                {t("sendMessage")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
