import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const schools = await sql`SELECT id, name, email, phone, status, created_at FROM public.schools ORDER BY created_at DESC`
    return NextResponse.json({ success: true, schools })
  } catch (error: any) {
    console.error("[v0] Super-admin schools error:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to load schools" }, { status: 500 })
  }
}