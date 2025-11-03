"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Package, Plus, Search, AlertTriangle, BookOpen, Wrench, Trash2, Minus, History } from "lucide-react"
import type { InventoryItem, RemovalRecord } from "@/lib/types"

export default function StorePage() {
  const { user, t, isLoading } = useAuth()
  const router = useRouter()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false)
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false)
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [restockQuantity, setRestockQuantity] = useState("")
  const [removeQuantity, setRemoveQuantity] = useState("")
  const [removeReason, setRemoveReason] = useState("")
  const [activeTab, setActiveTab] = useState<"books" | "equipment">("books")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push("/login")
    } else if (user.role !== "school_admin") {
      router.push("/")
    }
  }, [user, router, isLoading])

  useEffect(() => {
    if (user?.schoolId) {
      try {
        const storedItems = localStorage.getItem(`ikaabe_inventory_${user.schoolId}`)
        if (storedItems) {
          const parsedItems = JSON.parse(storedItems)
          setItems(parsedItems)
        }
      } catch (error) {
        console.error("[v0] Error loading inventory:", error)
        setItems([])
      }
      setLoading(false)
    }
  }, [user])

  if (isLoading || !user || user.role !== "school_admin") {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  const handleAddItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.currentTarget)

      const quantity = Number.parseInt(formData.get("quantity") as string) || 0

      const newItem: InventoryItem = {
        id: `item-${Date.now()}`,
        schoolId: user.schoolId!,
        name: (formData.get("name") as string) || "",
        category: activeTab,
        quantity,
        minQuantity: 0,
        unitPrice: 0,
        supplier: "",
        lastRestocked: new Date().toISOString().split("T")[0],
        status: quantity === 0 ? "out_of_stock" : "in_stock",
        notes: "",
        createdAt: new Date().toISOString(),
      }

      console.log("[v0] Adding new item:", newItem)

      const updatedItems = [...items, newItem]
      setItems(updatedItems)
      localStorage.setItem(`ikaabe_inventory_${user.schoolId}`, JSON.stringify(updatedItems))
      setIsAddDialogOpen(false)

      e.currentTarget.reset()
    } catch (error) {
      console.error("[v0] Error adding item:", error)
      alert("Error adding item. Please try again.")
    }
  }

  const handleRestock = () => {
    if (!selectedItem || !restockQuantity) return

    try {
      const additionalQty = Number.parseInt(restockQuantity) || 0
      const newQuantity = selectedItem.quantity + additionalQty

      const updatedItem: InventoryItem = {
        ...selectedItem,
        quantity: newQuantity,
        lastRestocked: new Date().toISOString().split("T")[0],
        status: newQuantity === 0 ? "out_of_stock" : "in_stock",
      }

      console.log("[v0] Restocking item:", updatedItem)

      const updatedItems = items.map((item) => (item.id === selectedItem.id ? updatedItem : item))
      setItems(updatedItems)
      localStorage.setItem(`ikaabe_inventory_${user.schoolId}`, JSON.stringify(updatedItems))
      setIsRestockDialogOpen(false)
      setSelectedItem(null)
      setRestockQuantity("")
    } catch (error) {
      console.error("[v0] Error restocking item:", error)
      alert("Error restocking item. Please try again.")
    }
  }

  const handleRemoveItem = (itemId: string) => {
    if (!confirm(t("confirmRemove") || "Are you sure you want to remove this item?")) return

    try {
      console.log("[v0] Removing item:", itemId)
      const updatedItems = items.filter((item) => item.id !== itemId)
      setItems(updatedItems)
      localStorage.setItem(`ikaabe_inventory_${user.schoolId}`, JSON.stringify(updatedItems))
    } catch (error) {
      console.error("[v0] Error removing item:", error)
      alert("Error removing item. Please try again.")
    }
  }

  const handleRemoveQuantity = () => {
    if (!selectedItem || !removeQuantity || !removeReason.trim()) {
      alert(t("fillAllFields") || "Please fill all fields")
      return
    }

    try {
      const qtyToRemove = Number.parseInt(removeQuantity) || 0

      if (qtyToRemove <= 0) {
        alert("Quantity must be greater than 0")
        return
      }

      if (qtyToRemove > selectedItem.quantity) {
        alert("Cannot remove more than available quantity")
        return
      }

      const newQuantity = selectedItem.quantity - qtyToRemove

      const removalRecord: RemovalRecord = {
        id: `removal-${Date.now()}`,
        schoolId: user.schoolId!,
        itemId: selectedItem.id,
        itemName: selectedItem.name,
        category: selectedItem.category as "books" | "equipment",
        quantityRemoved: qtyToRemove,
        reason: removeReason,
        removedBy: user.id,
        removedByName: user.name,
        removedAt: new Date().toISOString(),
        previousQuantity: selectedItem.quantity,
        newQuantity: newQuantity,
      }

      const updatedItem: InventoryItem = {
        ...selectedItem,
        quantity: newQuantity,
        status: newQuantity === 0 ? "out_of_stock" : "in_stock",
        removalHistory: [...(selectedItem.removalHistory || []), removalRecord],
      }

      console.log("[v0] Removing quantity from item:", updatedItem)

      const updatedItems = items.map((item) => (item.id === selectedItem.id ? updatedItem : item))
      setItems(updatedItems)
      localStorage.setItem(`ikaabe_inventory_${user.schoolId}`, JSON.stringify(updatedItems))

      setIsRemoveDialogOpen(false)
      setSelectedItem(null)
      setRemoveQuantity("")
      setRemoveReason("")
    } catch (error) {
      console.error("[v0] Error removing quantity:", error)
      alert("Error removing quantity. Please try again.")
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = item.category === activeTab
    return matchesSearch && matchesCategory
  })

  const bookItems = items.filter((item) => item.category === "books")
  const equipmentItems = items.filter((item) => item.category === "equipment")

  const totalBooks = bookItems.length
  const totalEquipment = equipmentItems.length
  const totalBookQuantity = bookItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalEquipmentQuantity = equipmentItems.reduce((sum, item) => sum + item.quantity, 0)
  const lowStockBooks = bookItems.filter((item) => item.status === "low_stock" || item.status === "out_of_stock").length
  const lowStockEquipment = equipmentItems.filter(
    (item) => item.status === "low_stock" || item.status === "out_of_stock",
  ).length

  return (
    <div className="space-y-6 mt-8">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalBooks")}</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBooks}</div>
            <p className="text-xs text-muted-foreground">
              {t("quantity")}: {totalBookQuantity}
            </p>
            <p className="text-xs text-muted-foreground">
              {lowStockBooks} {t("lowStock")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalEquipment")}</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEquipment}</div>
            <p className="text-xs text-muted-foreground">
              {t("quantity")}: {totalEquipmentQuantity}
            </p>
            <p className="text-xs text-muted-foreground">
              {lowStockEquipment} {t("lowStock")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalItems")}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{items.length}</div>
            <p className="text-xs text-muted-foreground">
              {t("quantity")}: {totalBookQuantity + totalEquipmentQuantity}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("lowStockItems")}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{lowStockBooks + lowStockEquipment}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>{t("store")}</CardTitle>
              <CardDescription>Manage school books and equipment</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("addItem")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {t("addItem")} - {activeTab === "books" ? t("books") : t("equipment")}
                  </DialogTitle>
                  <DialogDescription>Add a new item to the store</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddItem} className="space-y-4">
                  <div>
                    <Label htmlFor="name">{t("itemName")}</Label>
                    <Input type="text" name="name" required placeholder="Enter item name" />
                  </div>
                  <div>
                    <Label htmlFor="quantity">{t("quantity")}</Label>
                    <Input type="number" name="quantity" required min="0" placeholder="Enter quantity" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      {t("cancel")}
                    </Button>
                    <Button type="submit">{t("save")}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "books" | "equipment")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="books" className="gap-2">
                <BookOpen className="h-4 w-4" />
                {t("books")}
              </TabsTrigger>
              <TabsTrigger value="equipment" className="gap-2">
                <Wrench className="h-4 w-4" />
                {t("equipment")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="books" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search books..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                      </div>
                      <Badge
                        variant={
                          item.status === "in_stock"
                            ? "default"
                            : item.status === "low_stock"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {item.status === "in_stock"
                          ? t("inStock")
                          : item.status === "low_stock"
                            ? t("lowStock")
                            : t("outOfStock")}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-muted-foreground">{t("quantity")}:</span>
                        <span className="font-medium ml-2">{item.quantity}</span>
                      </div>
                      {item.lastRestocked && (
                        <div>
                          <span className="text-muted-foreground">{t("lastRestocked")}:</span>
                          <span className="font-medium ml-2">{item.lastRestocked}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedItem(item)
                          setIsRestockDialogOpen(true)
                        }}
                      >
                        {t("restockItem")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedItem(item)
                          setIsRemoveDialogOpen(true)
                        }}
                      >
                        <Minus className="h-4 w-4 mr-1" />
                        {t("removeItems")}
                      </Button>
                      {item.removalHistory && item.removalHistory.length > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedItem(item)
                            setIsHistoryDialogOpen(true)
                          }}
                        >
                          <History className="h-4 w-4 mr-1" />
                          {t("removalHistory")}
                        </Button>
                      )}
                      <Button size="sm" variant="destructive" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 className="h-4 w-4 mr-1" />
                        {t("delete")}
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredItems.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No books found</div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="equipment" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search equipment..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                      </div>
                      <Badge
                        variant={
                          item.status === "in_stock"
                            ? "default"
                            : item.status === "low_stock"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {item.status === "in_stock"
                          ? t("inStock")
                          : item.status === "low_stock"
                            ? t("lowStock")
                            : t("outOfStock")}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-muted-foreground">{t("quantity")}:</span>
                        <span className="font-medium ml-2">{item.quantity}</span>
                      </div>
                      {item.lastRestocked && (
                        <div>
                          <span className="text-muted-foreground">{t("lastRestocked")}:</span>
                          <span className="font-medium ml-2">{item.lastRestocked}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedItem(item)
                          setIsRestockDialogOpen(true)
                        }}
                      >
                        {t("restockItem")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedItem(item)
                          setIsRemoveDialogOpen(true)
                        }}
                      >
                        <Minus className="h-4 w-4 mr-1" />
                        {t("removeItems")}
                      </Button>
                      {item.removalHistory && item.removalHistory.length > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedItem(item)
                            setIsHistoryDialogOpen(true)
                          }}
                        >
                          <History className="h-4 w-4 mr-1" />
                          {t("removalHistory")}
                        </Button>
                      )}
                      <Button size="sm" variant="destructive" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 className="h-4 w-4 mr-1" />
                        {t("delete")}
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredItems.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No equipment found</div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
