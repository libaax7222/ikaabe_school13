"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, GraduationCap, ClipboardCheck, FileText, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

const SchoolAdminNav = () => {
  const pathname = usePathname()
  const { t } = useTranslation()

  return (
    <nav>
      {/* ... existing code here ... */}

      <Link
        href="/school-admin/classes"
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent",
          pathname === "/school-admin/classes" ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <BookOpen className="h-4 w-4" />
        {t("classes")}
      </Link>
      <Link
        href="/school-admin/grades"
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent",
          pathname === "/school-admin/grades" ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <GraduationCap className="h-4 w-4" />
        {t("grades")}
      </Link>
      <Link
        href="/school-admin/exams"
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent",
          pathname === "/school-admin/exams" ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <FileText className="h-4 w-4" />
        Exams
      </Link>
      <Link
        href="/school-admin/sms"
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent",
          pathname === "/school-admin/sms" ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <MessageCircle className="h-4 w-4" />
        SMS
      </Link>
      <Link
        href="/school-admin/attendance"
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent",
          pathname === "/school-admin/attendance" ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <ClipboardCheck className="h-4 w-4" />
        {t("attendance")}
      </Link>

      {/* ... rest of code here ... */}
    </nav>
  )
}

export { SchoolAdminNav }
