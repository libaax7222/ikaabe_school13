import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { schoolName, email, phone, address, adminName, adminEmail, adminPassword, adminPhone } = body

    // Hash the password
    const passwordHash = await bcrypt.hash(adminPassword, 10)

    // Create school
    const schoolResult = await sql`
      INSERT INTO schools (name, email, phone, address, status, sms_credits)
      VALUES (${schoolName}, ${email}, ${phone}, ${address}, 'pending', 0)
      RETURNING id
    `

    const schoolId = schoolResult[0].id

    // Create admin profile
    await sql`
      INSERT INTO profiles (email, name, password_hash, role, school_id, phone)
      VALUES (${adminEmail}, ${adminName}, ${passwordHash}, 'school_admin', ${schoolId}, ${adminPhone})
    `

    return NextResponse.json({ success: true, schoolId })
  } catch (error: any) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: error.message || "Registration failed" }, { status: 500 })
  }
}
