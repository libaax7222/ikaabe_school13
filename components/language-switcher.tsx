"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Languages } from "lucide-react"

export function LanguageSwitcher() {
  const { language, setLanguage } = useAuth()

  return (
    <Button variant="ghost" size="sm" onClick={() => setLanguage(language === "en" ? "so" : "en")} className="gap-2">
      <Languages className="h-4 w-4" />
      <span className="text-sm font-medium">{language === "en" ? "SO" : "EN"}</span>
    </Button>
  )
}
