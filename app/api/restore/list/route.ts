import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth-utils"

export async function GET() {
  try {
    const session = await getSession()

    if (!session || session.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get deleted records
    const schools = await sql`
      SELECT * FROM schools 
      WHERE deleted_at IS NOT NULL 
      ORDER BY deleted_at DESC
    `

    const teachers = await sql`
      SELECT * FROM teachers 
      WHERE deleted_at IS NOT NULL 
      ORDER BY deleted_at DESC
    `

    const students = await sql`
      SELECT * FROM students 
      WHERE deleted_at IS NOT NULL 
      ORDER BY deleted_at DESC
    `

    const classes = await sql`
      SELECT * FROM classes 
      WHERE deleted_at IS NOT NULL 
      ORDER BY deleted_at DESC
    `

    return NextResponse.json({ schools, teachers, students, classes })
  } catch (error: any) {
    console.error("Error fetching deleted records:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
