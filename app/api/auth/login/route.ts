import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const users = await sql`
      SELECT p.id, p.email, p.name, p.role, p.password_hash, p.school_id, s.status as school_status
      FROM public.profiles p
      LEFT JOIN public.schools s ON s.id = p.school_id
      WHERE p.email = ${email}
      LIMIT 1
    `

    if (!users || users.length === 0) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const user = users[0]

    const passwordMatch = user.password_hash ? await bcrypt.compare(password, user.password_hash) : false
    if (!passwordMatch) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // If user is a school admin, ensure the school is approved (active)
    if (user.role === 'school_admin') {
      if (!user.school_status || user.school_status !== 'active') {
        return NextResponse.json({ error: "Your school is not yet approved by the super admin. Please wait for approval." }, { status: 403 })
      }
    }

    // successful login (session creation can be handled elsewhere)
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        schoolId: user.school_id,
      },
    })
  } catch (error: any) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}