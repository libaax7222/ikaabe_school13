import { sql } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function CheckDBPage() {
  let dbStatus = "Unknown"
  let userExists = false
  let userData: any = null
  let error: string | null = null

  try {
    // Test database connection
    const result = await sql`SELECT NOW() as current_time`
    dbStatus = "Connected"

    // Check if user exists
    const userResult = await sql`
      SELECT id, email, name, role, password_hash
      FROM public.profiles
      WHERE email = 'abdirizakh7222@gmail.com'
      LIMIT 1
    `

    if (userResult.length > 0) {
      userExists = true
      userData = {
        id: userResult[0].id,
        email: userResult[0].email,
        name: userResult[0].name,
        role: userResult[0].role,
        hasPasswordHash: !!userResult[0].password_hash,
        passwordHashPreview: userResult[0].password_hash?.substring(0, 30) + "...",
      }
    }
  } catch (err: any) {
    error = err.message
    dbStatus = "Error"
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Database Connection Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <strong>Status:</strong>{" "}
                <span className={dbStatus === "Connected" ? "text-green-600" : "text-red-600"}>{dbStatus}</span>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <strong>Error:</strong> {error}
                </div>
              )}

              <div>
                <strong>User Exists:</strong>{" "}
                <span className={userExists ? "text-green-600" : "text-red-600"}>{userExists ? "Yes" : "No"}</span>
              </div>

              {userData && (
                <div className="bg-gray-50 rounded p-4 space-y-2">
                  <div>
                    <strong>ID:</strong> {userData.id}
                  </div>
                  <div>
                    <strong>Email:</strong> {userData.email}
                  </div>
                  <div>
                    <strong>Name:</strong> {userData.name}
                  </div>
                  <div>
                    <strong>Role:</strong> {userData.role}
                  </div>
                  <div>
                    <strong>Has Password Hash:</strong>{" "}
                    <span className={userData.hasPasswordHash ? "text-green-600" : "text-red-600"}>
                      {userData.hasPasswordHash ? "Yes" : "No"}
                    </span>
                  </div>
                  {userData.hasPasswordHash && (
                    <div>
                      <strong>Password Hash Preview:</strong>
                      <code className="block mt-1 text-xs bg-white p-2 rounded">{userData.passwordHashPreview}</code>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
