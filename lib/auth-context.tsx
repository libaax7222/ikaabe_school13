"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Language } from "./types"
import { translations } from "./translations"

interface User {
  id: string
  email: string
  name: string
  role: "super_admin" | "school_admin" | "teacher"
  schoolId?: string
  teacherId?: string
  language: Language
}

interface AuthContextType {
  user: User | null
  language: Language
  setLanguage: (lang: Language) => void
  logout: () => Promise<void>
  isLoading: boolean
  t: (key: string) => string
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [language, setLanguageState] = useState<Language>("en")
  const [isLoading, setIsLoading] = useState(true)

  const fetchSession = async () => {
    try {
      const response = await fetch("/api/auth/session")
      const data = await response.json()

      if (data.user) {
        const storedLanguage = (localStorage.getItem("ikaabe_language") as Language) || "en"
        const userData: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
          schoolId: data.user.schoolId,
          language: storedLanguage,
        }
        setUser(userData)
        setLanguageState(storedLanguage)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error("[v0] Session fetch error:", error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSession()
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("ikaabe_language", lang)
    if (user) {
      setUser({ ...user, language: lang })
    }
  }

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      setUser(null)
      window.location.href = "/login"
    } catch (error) {
      console.error("[v0] Logout error:", error)
    }
  }

  const refreshSession = async () => {
    await fetchSession()
  }

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en?.[key] || key
  }

  return (
    <AuthContext.Provider value={{ user, language, setLanguage, logout, isLoading, t, refreshSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function useLanguage() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within an AuthProvider")
  }
  return {
    language: context.language,
    setLanguage: context.setLanguage,
    t: context.t,
  }
}
