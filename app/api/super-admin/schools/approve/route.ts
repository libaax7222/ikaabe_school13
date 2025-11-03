import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const { schoolId, action } = await request.json()
    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 })
    }
    // action: 'approve' or 'suspend'
    const newStatus = action === 'approve' ? 'active' : action === 'suspend' ? 'suspended' : null
    if (!newStatus) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    await sql`
      UPDATE public.schools SET status = ${newStatus} WHERE id = ${schoolId}
    `

    return NextResponse.json({ success: true, status: newStatus })
  } catch (error: any) {
    console.error("[v0] Approve school error:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to update school" }, { status: 500 })
  }
}