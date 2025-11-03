import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    console.log("[v0] Checking database for user:", email)

    const users = await sql`
      SELECT id, email, name, role, password_hash
      FROM public.profiles
      WHERE email = ${email}
      LIMIT 1
    `

    console.log("[v0] Query result:", users.length > 0 ? "User found" : "User not found")

    if (users.length === 0) {
      return NextResponse.json({
        connected: true,
        userExists: false,
        message: "User not found in database",
      })
    }

    const user = users[0]

    return NextResponse.json({
      connected: true,
      userExists: true,
      hasPasswordHash: !!user.password_hash,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      passwordHashPreview: user.password_hash ? user.password_hash.substring(0, 20) + "..." : null,
    })
  } catch (error: any) {
    console.error("[v0] Database check error:", error)
    return NextResponse.json(
      {
        connected: false,
        error: error.message || "Database connection failed",
      },
      { status: 500 },
    )
  }
}
