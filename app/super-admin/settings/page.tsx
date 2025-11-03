"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DollarSign, Save } from "lucide-react"

interface PricingPlan {
  id: string
  name: string
  nameSomali: string
  price: number
  period: "monthly" | "yearly"
}

export default function SettingsPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [plans, setPlans] = useState<PricingPlan[]>([
    {
      id: "monthly",
      name: "Monthly Plan",
      nameSomali: "Qorshe Bishii",
      price: 120,
      period: "monthly",
    },
    {
      id: "yearly",
      name: "Yearly Plan",
      nameSomali: "Qorshe Sannadkii",
      price: 1200,
      period: "yearly",
    },
  ])

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "super_admin") {
      router.push("/")
    } else {
      // Load pricing from localStorage
      const savedPricing = localStorage.getItem("ikaabe_pricing")
      if (savedPricing) {
        setPlans(JSON.parse(savedPricing))
      }
    }
  }, [user, router])

  if (!user || user.role !== "super_admin") {
    return null
  }

  const handlePriceChange = (planId: string, newPrice: string) => {
    const price = Number.parseFloat(newPrice) || 0
    setPlans(plans.map((plan) => (plan.id === planId ? { ...plan, price } : plan)))
  }

  const handleSave = async () => {
    setIsSaving(true)

    // Save to localStorage
    localStorage.setItem("ikaabe_pricing", JSON.stringify(plans))

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    setIsSaving(false)
  }

  return (
    <DashboardLayout title="Settings">
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              {t("language") === "so" ? "Qiimaha Subscription-ka" : "Subscription Pricing"}
            </CardTitle>
            <CardDescription>
              {t("language") === "so"
                ? "Wax ka beddel qiimaha subscription-ka ee dugsiyada"
                : "Manage subscription pricing for schools"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {plans.map((plan) => (
              <div key={plan.id} className="border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.nameSomali}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${plan.price}</p>
                    <p className="text-sm text-muted-foreground">per {plan.period === "monthly" ? "month" : "year"}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`price-${plan.id}`}>
                    {t("language") === "so" ? "Qiimaha Cusub" : "New Price"} (USD)
                  </Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id={`price-${plan.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={plan.price}
                        onChange={(e) => handlePriceChange(plan.id, e.target.value)}
                        className="pl-7"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-muted rounded-lg p-4">
                  <p className="text-sm font-medium mb-2">
                    {t("language") === "so" ? "Macluumaad Dheeraad ah" : "Additional Information"}
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>
                      •{" "}
                      {t("language") === "so"
                        ? "Dugsiyada cusub waxay helayaan 30 maalmood oo bilaash ah"
                        : "New schools get 30-day free trial"}
                    </li>
                    <li>
                      •{" "}
                      {t("language") === "so"
                        ? "Qiimaha cusub wuxuu saameyn doonaa dugsiyada cusub oo keliya"
                        : "Price changes only affect new subscriptions"}
                    </li>
                    <li>
                      •{" "}
                      {t("language") === "so"
                        ? "Dugsiyada hadda jira way sii wadi doonaan qiimahoodii hore"
                        : "Existing schools keep their current pricing"}
                    </li>
                  </ul>
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-4">
              <Button onClick={handleSave} disabled={isSaving} size="lg">
                <Save className="h-4 w-4 mr-2" />
                {isSaving
                  ? t("language") === "so"
                    ? "Kaydinta..."
                    : "Saving..."
                  : t("language") === "so"
                    ? "Kaydi Isbeddelka"
                    : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Current Pricing Summary */}
        <Card>
          <CardHeader>
            <CardTitle>{t("language") === "so" ? "Koobka Qiimaha" : "Pricing Summary"}</CardTitle>
            <CardDescription>
              {t("language") === "so"
                ? "Qiimaha hadda jira ee subscription-ka"
                : "Current subscription pricing overview"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {plans.map((plan) => (
                <div key={plan.id} className="border border-border rounded-lg p-4 bg-muted/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{plan.name}</p>
                      <p className="text-sm text-muted-foreground">{plan.nameSomali}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary">${plan.price}</p>
                      <p className="text-xs text-muted-foreground">
                        /
                        {plan.period === "monthly"
                          ? t("language") === "so"
                            ? "bil"
                            : "month"
                          : t("language") === "so"
                            ? "sanad"
                            : "year"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
