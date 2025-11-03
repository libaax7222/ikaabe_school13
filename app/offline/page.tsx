import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { WifiOff } from "lucide-react"
import Link from "next/link"

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-2" style={{ borderColor: "#1B7F3D" }}>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div
              className="h-16 w-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#F39C12" }}
            >
              <WifiOff className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl" style={{ color: "#1B7F3D" }}>
            Internetka Ma Jiro
          </CardTitle>
          <CardDescription>
            Waxay u egtahay inaad lumisay xidhiidhka internetka. Qaar ka mid ah features-ka lama heli karo hadda.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 text-center">Fadlan hubi xidhiidhka internetka oo isku day mar kale.</p>
          <Button
            asChild
            className="w-full text-white"
            style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
          >
            <Link href="/">Isku Day Mar Kale</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
