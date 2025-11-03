"use client"

import { useEffect, useState } from "react"
import { X, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    setIsIOS(iOS)

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      return
    }

    // Check if user has dismissed the prompt before
    const dismissed = localStorage.getItem("ikaabe_install_dismissed")
    if (dismissed) {
      return
    }

    if (iOS) {
      setTimeout(() => {
        setShowPrompt(true)
      }, 10000)
      return
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      // Show prompt after 10 seconds
      setTimeout(() => {
        setShowPrompt(true)
      }, 10000)
    }

    window.addEventListener("beforeinstallprompt", handler)

    return () => {
      window.removeEventListener("beforeinstallprompt", handler)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt && !isIOS) {
      return
    }

    if (isIOS) {
      // iOS users need to manually add to home screen
      setShowPrompt(false)
      return
    }

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      setDeferredPrompt(null)
      setShowPrompt(false)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem("ikaabe_install_dismissed", "true")
  }

  if (!showPrompt) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 pointer-events-none">
      <Card
        className="w-full max-w-md pointer-events-auto animate-slide-up shadow-2xl border-2"
        style={{ borderColor: "#1B7F3D" }}
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: "#1B7F3D" }}
              >
                <img src="/icon-192.png" alt="Ikaabe" className="w-10 h-10 rounded-lg" />
              </div>
              <div>
                <h3 className="font-bold text-lg" style={{ color: "#1B7F3D" }}>
                  Ku Rakib Ikaabe
                </h3>
                <p className="text-sm text-gray-600">Hel khadka degdegga ah</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleDismiss} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {isIOS ? (
            <div className="text-sm text-gray-700 mb-4">
              <p className="mb-2">Si aad u rakibto Ikaabe iPhone-kaaga:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs">
                <li>Riix Share button (calaamadda sare leh daruur)</li>
                <li>Scroll hoos oo dooro "Add to Home Screen"</li>
                <li>Riix "Add" si aad u dhamaysato</li>
              </ol>
            </div>
          ) : (
            <p className="text-sm text-gray-700 mb-4">
              Ku rakib Ikaabe si aad u hesho khadka degdegga ah, offline access, iyo waayo-aragnimo wanaagsan. Waxay ka
              shaqeynaysaa mobile, tablet, iyo computer.
            </p>
          )}

          <div className="flex gap-3">
            {!isIOS && (
              <Button
                onClick={handleInstall}
                className="flex-1 text-white font-semibold"
                style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
              >
                <Download className="h-4 w-4 mr-2" />
                Ku Rakib Hadda
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleDismiss}
              className={`${isIOS ? "flex-1" : "flex-1"} bg-transparent`}
            >
              {isIOS ? "Fahamay" : "Markale"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
