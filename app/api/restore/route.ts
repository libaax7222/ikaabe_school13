import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth-utils"

export async function POST(request: Request) {
  try {
    const session = await getSession()

    if (!session || session.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id, table } = await request.json()

    // Restore record
    await sql`
      UPDATE ${sql(table)}
      SET deleted_at = NULL, deleted_by = NULL
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error restoring record:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession()

    if (!session || session.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id, table } = await request.json()

    // Permanently delete record
    await sql`
      DELETE FROM ${sql(table)}
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error deleting record:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
