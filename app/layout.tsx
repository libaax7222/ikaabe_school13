import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/lib/auth-context"
import "./globals.css"
import { Suspense } from "react"
import { RegisterServiceWorker } from "@/components/register-sw"

const geistSans = GeistSans.variable
const geistMono = GeistMono.variable

export const metadata: Metadata = {
  title: "Ikaabe School Management System",
  description: "Nidaamka Maamulka Dugsiyada Ugu Casrisan Soomaaliya",
  generator: "v0.app",
  manifest: "/manifest.json",
  themeColor: "#1B7F3D",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ikaabe",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="so" className={`${geistSans} ${geistMono} antialiased`}>
      <head>
        <link rel="icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icon-152.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Ikaabe" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#1B7F3D" />
      </head>
      <body>
        <RegisterServiceWorker />
        <Suspense fallback={<div>Loading...</div>}>
          <AuthProvider>{children}</AuthProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
