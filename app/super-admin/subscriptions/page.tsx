"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { SuperAdminNav } from "@/components/super-admin-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { mockSchools, mockPricingPlans } from "@/lib/mock-data"
import { CreditCard, TrendingUp, DollarSign, Calendar, Check, X } from "lucide-react"

export default function SubscriptionsPage() {
  const { user, t } = useAuth()
  const router = useRouter()

  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<any>(null)
  const [editedPlan, setEditedPlan] = useState({
    name: "",
    price: 0,
    interval: "month",
    features: [] as string[],
  })
  const [newFeature, setNewFeature] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "super_admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "super_admin") {
    return null
  }

  const activeSubscriptions = mockSchools.filter((s) => s.subscriptionStatus === "active")
  const trialSubscriptions = mockSchools.filter((s) => s.subscriptionStatus === "trial")
  const inactiveSubscriptions = mockSchools.filter((s) => s.subscriptionStatus === "inactive")

  const totalRevenue = activeSubscriptions.length * 150
  const monthlyRecurring = activeSubscriptions.length * 150

  const handleEditPlan = (plan: any) => {
    setSelectedPlan(plan)
    setEditedPlan({
      name: plan.name,
      price: plan.price,
      interval: plan.interval,
      features: [...plan.features],
    })
    setEditDialogOpen(true)
  }

  const handleSavePlan = () => {
    console.log("[v0] Saving edited plan:", editedPlan)
    setEditDialogOpen(false)
    setSelectedPlan(null)
  }

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setEditedPlan({
        ...editedPlan,
        features: [...editedPlan.features, newFeature.trim()],
      })
      setNewFeature("")
    }
  }

  const handleRemoveFeature = (index: number) => {
    setEditedPlan({
      ...editedPlan,
      features: editedPlan.features.filter((_, i) => i !== index),
    })
  }

  return (
    <DashboardLayout title="Subscription Management">
      <SuperAdminNav />

      <div className="space-y-8 mt-8">
        {/* Revenue Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">MRR</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${monthlyRecurring.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Monthly recurring revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeSubscriptions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{trialSubscriptions.length} on trial</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2.5%</div>
              <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Plans */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing Plans</CardTitle>
            <CardDescription>Available subscription tiers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              {mockPricingPlans.map((plan) => (
                <div key={plan.id} className="border border-border rounded-lg p-6 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <div className="mt-2">
                      <span className="text-3xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">/{plan.interval}</span>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => handleEditPlan(plan)}>
                    Edit Plan
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Subscriptions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Active Subscriptions</CardTitle>
                <CardDescription>Schools with active paid subscriptions</CardDescription>
              </div>
              <Badge variant="secondary">{activeSubscriptions.length} schools</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeSubscriptions.map((school) => (
                <div key={school.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{school.name}</p>
                      <p className="text-sm text-muted-foreground">{school.email}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <Badge variant="default">Active</Badge>
                    <p className="text-sm text-muted-foreground">Expires: {school.subscriptionEndDate}</p>
                    <p className="text-sm font-medium">{school.studentsCount} students</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trial Subscriptions */}
        {trialSubscriptions.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Trial Subscriptions</CardTitle>
                  <CardDescription>Schools currently on trial period</CardDescription>
                </div>
                <Badge variant="secondary">{trialSubscriptions.length} schools</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {trialSubscriptions.map((school) => (
                  <div
                    key={school.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-semibold">{school.name}</p>
                        <p className="text-sm text-muted-foreground">{school.email}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="outline" className="border-yellow-600 text-yellow-600">
                        Trial
                      </Badge>
                      <p className="text-sm text-muted-foreground">Ends: {school.subscriptionEndDate}</p>
                      <Button size="sm" variant="default">
                        Convert to Paid
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Inactive Subscriptions */}
        {inactiveSubscriptions.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Inactive Subscriptions</CardTitle>
                  <CardDescription>Schools with expired or cancelled subscriptions</CardDescription>
                </div>
                <Badge variant="destructive">{inactiveSubscriptions.length} schools</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {inactiveSubscriptions.map((school) => (
                  <div
                    key={school.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                        <CreditCard className="h-6 w-6 text-destructive" />
                      </div>
                      <div>
                        <p className="font-semibold">{school.name}</p>
                        <p className="text-sm text-muted-foreground">{school.email}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="destructive">Inactive</Badge>
                      <p className="text-sm text-muted-foreground">Expired: {school.subscriptionEndDate}</p>
                      <Button size="sm" variant="outline">
                        Reactivate
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Plan Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Pricing Plan</DialogTitle>
            <DialogDescription>Update the pricing plan details and features</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="plan-name">Plan Name</Label>
              <Input
                id="plan-name"
                value={editedPlan.name}
                onChange={(e) => setEditedPlan({ ...editedPlan, name: e.target.value })}
                placeholder="e.g., Basic, Pro, Enterprise"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="plan-price">Price ($)</Label>
                <Input
                  id="plan-price"
                  type="number"
                  value={editedPlan.price}
                  onChange={(e) => setEditedPlan({ ...editedPlan, price: Number(e.target.value) })}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="plan-interval">Billing Interval</Label>
                <select
                  id="plan-interval"
                  value={editedPlan.interval}
                  onChange={(e) => setEditedPlan({ ...editedPlan, interval: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Features</Label>
              <div className="space-y-2">
                {editedPlan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input value={feature} readOnly className="flex-1" />
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveFeature(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-2">
                <Input
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  placeholder="Add new feature..."
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddFeature()
                    }
                  }}
                />
                <Button type="button" onClick={handleAddFeature}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePlan}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
