import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if user exists
    const users = await sql`
      SELECT id, email, name, role, password_hash 
      FROM public.profiles 
      WHERE email = 'abdirizakh7222@gmail.com'
    `

    if (users.length === 0) {
      return NextResponse.json({
        success: false,
        message: "User not found in database",
      })
    }

    const user = users[0]

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        hasPasswordHash: !!user.password_hash,
        passwordHashLength: user.password_hash?.length || 0,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    )
  }
}
