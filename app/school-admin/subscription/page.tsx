"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Calendar, DollarSign, CheckCircle, AlertCircle, Clock } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface PricingPlan {
  id: string
  name: string
  nameSomali: string
  price: number
  period: "monthly" | "yearly"
}

interface School {
  id: string
  name: string
  subscriptionStatus: "active" | "trial" | "inactive"
  subscriptionEndDate: string
}

export default function SubscriptionPage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [school, setSchool] = useState<School | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    if (user.role !== "school_admin") {
      router.push("/")
      return
    }

    // Load pricing plans from localStorage
    const savedPricing = localStorage.getItem("ikaabe_pricing")
    if (savedPricing) {
      setPlans(JSON.parse(savedPricing))
    } else {
      // Default pricing if not set
      setPlans([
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
    }

    const activatedSchools = JSON.parse(localStorage.getItem("ikaabe_activated_schools") || "[]")
    const pendingSchools = JSON.parse(localStorage.getItem("ikaabe_pending_schools") || "[]")
    const allSchools = [...activatedSchools, ...pendingSchools]

    const currentSchool = allSchools.find((s: School) => s.id === user.schoolId)
    if (currentSchool) {
      setSchool(currentSchool)
    }

    setLoading(false)
  }, [user, router])

  if (!user || user.role !== "school_admin" || loading) {
    return null
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            {t("language") === "so" ? "Firfircoon" : "Active"}
          </Badge>
        )
      case "trial":
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            {t("language") === "so" ? "Tijaabo" : "Trial"}
          </Badge>
        )
      case "inactive":
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            {t("language") === "so" ? "Ma shaqeynayo" : "Inactive"}
          </Badge>
        )
      default:
        return null
    }
  }

  const getDaysRemaining = () => {
    if (!school?.subscriptionEndDate) return 0
    const endDate = new Date(school.subscriptionEndDate)
    const today = new Date()
    const diffTime = endDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const daysRemaining = getDaysRemaining()
  const isExpiringSoon = daysRemaining <= 7 && daysRemaining > 0

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t("language") === "so" ? "Subscription" : "Subscription"}</h1>
        <p className="text-muted-foreground mt-2">
          {t("language") === "so"
            ? "Eeg xaaladda subscription-kaaga iyo qiimaha lacagta"
            : "View your subscription status and pricing information"}
        </p>
      </div>

      {/* Current Subscription Status */}
      {school && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              {t("language") === "so" ? "Xaaladda Subscription-ka" : "Subscription Status"}
            </CardTitle>
            <CardDescription>
              {t("language") === "so"
                ? "Macluumaadka subscription-kaaga hadda jira"
                : "Your current subscription information"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">{t("language") === "so" ? "Xaalad" : "Status"}</p>
                <div className="mt-1">{getStatusBadge(school.subscriptionStatus)}</div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{t("language") === "so" ? "Dhammaanaya" : "Expires"}</p>
                <p className="text-lg font-semibold mt-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {school.subscriptionEndDate}
                </p>
              </div>
            </div>

            {daysRemaining > 0 && (
              <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  {t("language") === "so"
                    ? `${daysRemaining} maalmood ayaa ka haray subscription-kaaga`
                    : `${daysRemaining} days remaining on your subscription`}
                </p>
              </div>
            )}

            {isExpiringSoon && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t("language") === "so" ? "Digniin!" : "Warning!"}</AlertTitle>
                <AlertDescription>
                  {t("language") === "so"
                    ? "Subscription-kaagu wuxuu dhammaan doonaa dhowr maalmood gudahood. Fadlan cusboonaysii si aad u sii wadi karto adeegyada."
                    : "Your subscription is expiring soon. Please renew to continue using our services."}
                </AlertDescription>
              </Alert>
            )}

            {daysRemaining <= 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t("language") === "so" ? "Subscription Dhammaaday" : "Subscription Expired"}</AlertTitle>
                <AlertDescription>
                  {t("language") === "so"
                    ? "Subscription-kaagu wuu dhammaaday. Fadlan la xiriir maamulaha guud si aad u cusboonaysato."
                    : "Your subscription has expired. Please contact the super admin to renew."}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pricing Plans */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {t("language") === "so" ? "Qiimaha Subscription-ka" : "Subscription Pricing"}
          </CardTitle>
          <CardDescription>
            {t("language") === "so"
              ? "Qiimaha lacagta ee qorshooyinka subscription-ka"
              : "Available subscription plans and pricing"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="border-2 border-border rounded-lg p-6 hover:border-primary transition-colors"
              >
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold">{t("language") === "so" ? plan.nameSomali : plan.name}</h3>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-primary">${plan.price}</span>
                    <span className="text-muted-foreground ml-2">
                      /
                      {plan.period === "monthly"
                        ? t("language") === "so"
                          ? "bil"
                          : "month"
                        : t("language") === "so"
                          ? "sanad"
                          : "year"}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <p className="text-sm">
                      {t("language") === "so" ? "Dhammaan features-ka system-ka" : "All system features included"}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <p className="text-sm">{t("language") === "so" ? "Taageero 24/7" : "24/7 support"}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <p className="text-sm">
                      {t("language") === "so"
                        ? "Updates iyo horumarinta joogto ah"
                        : "Regular updates and improvements"}
                    </p>
                  </div>
                  {plan.period === "yearly" && (
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <p className="text-sm font-semibold text-green-600">
                        {t("language") === "so" ? "Kaydi 2 bilood oo lacag ah!" : "Save 2 months worth!"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Alert className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{t("language") === "so" ? "Sidee loo cusboonaysiyo?" : "How to Renew?"}</AlertTitle>
            <AlertDescription>
              {t("language") === "so"
                ? "Si aad u cusboonaysato subscription-kaaga, fadlan la xiriir maamulaha guud (Super Admin). Waxay ku caawin doonaan cusboonaysiinta iyo bixinta."
                : "To renew your subscription, please contact the Super Admin. They will assist you with renewal and payment processing."}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
