"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LanguageSwitcher } from "@/components/language-switcher"
import { GraduationCap, CheckCircle2, Phone, MessageCircle } from "lucide-react"
import Link from "next/link"

export default function RegisterPage() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    schoolName: "",
    email: "",
    phone: "",
    address: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    adminPhone: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Registration failed")
      }

      setIsSubmitted(true)
    } catch (error: any) {
      console.error("Registration error:", error)
      alert(error.message || "Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2" style={{ borderColor: "#1B7F3D" }}>
          <CardHeader className="text-center">
            <div
              className="mx-auto mb-4 h-16 w-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#1B7F3D" }}
            >
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl" style={{ color: "#1B7F3D" }}>
              Soo Dhawoow!
            </CardTitle>
            <CardDescription className="text-base">
              Waad ku mahadsan tahay diiwaangelinta dugsigaaga Ikaabe. Kooxdeena waxay kula soo xiriiri doonaan{" "}
              <span className="font-semibold" style={{ color: "#F39C12" }}>
                24 saac gudahood
              </span>
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg p-4 border-2" style={{ backgroundColor: "#1B7F3D10", borderColor: "#1B7F3D" }}>
                <p className="text-sm font-semibold mb-3 text-center" style={{ color: "#1B7F3D" }}>
                  Haddii aad dag dag qabto:
                </p>
                <div className="space-y-2">
                  <a
                    href="https://wa.me/252617222842"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-sm transition-colors"
                    style={{ color: "#1B7F3D" }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span className="font-medium">WhatsApp:</span>
                    <span>0617222842</span>
                  </a>
                  <a
                    href="tel:+252612268088"
                    className="flex items-center justify-center gap-2 text-sm transition-colors"
                    style={{ color: "#1B7F3D" }}
                  >
                    <Phone className="h-4 w-4" />
                    <span className="font-medium">Call:</span>
                    <span>0612268088</span>
                  </a>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border" style={{ borderColor: "#F39C12" }}>
                <p className="text-sm font-medium mb-2" style={{ color: "#F39C12" }}>
                  Waa maxay waxa xiga?
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex gap-2">
                    <span style={{ color: "#1B7F3D" }}>1.</span>
                    <span>Waxaan xaqiijin doonnaa macluumaadka dugsigaaga</span>
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: "#1B7F3D" }}>2.</span>
                    <span>Waxaad heli doontaa login credentials email-kaaga</span>
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: "#1B7F3D" }}>3.</span>
                    <span>Waxaad heli doontaa Caawinaad 24/7</span>
                  </li>
                </ul>
              </div>
              <Link href="/" className="block">
                <Button className="w-full text-white" style={{ backgroundColor: "#1B7F3D" }}>
                  Ku Noqo Bogga Hore
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8" style={{ color: "#1B7F3D" }} />
            <span className="text-2xl font-bold" style={{ color: "#1B7F3D" }}>
              Ikaabe School
            </span>
          </Link>
          <LanguageSwitcher />
        </div>

        <Card className="border-2 shadow-xl" style={{ borderColor: "#1B7F3D" }}>
          <CardHeader style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}>
            <CardTitle className="text-2xl text-white">Register School</CardTitle>
            <CardDescription className="text-white/90">
              Fill out the form below to register your school with Ikaabe
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* School Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold" style={{ color: "#1B7F3D" }}>
                  School Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="schoolName">School Name *</Label>
                  <Input
                    id="schoolName"
                    name="schoolName"
                    value={formData.schoolName}
                    onChange={handleChange}
                    placeholder="Mogadishu International School"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">School Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="info@school.edu.so"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">School Phone *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+252-61-234-5678"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">School Address *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Hodan District, Mogadishu"
                    required
                  />
                </div>
              </div>

              {/* Admin Information */}
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: "#1B7F3D" }}>
                <h3 className="text-lg font-semibold" style={{ color: "#F39C12" }}>
                  School Administrator Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="adminName">Administrator Name *</Label>
                  <Input
                    id="adminName"
                    name="adminName"
                    value={formData.adminName}
                    onChange={handleChange}
                    placeholder="Ahmed Hassan"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="adminEmail">Administrator Email *</Label>
                    <Input
                      id="adminEmail"
                      name="adminEmail"
                      type="email"
                      value={formData.adminEmail}
                      onChange={handleChange}
                      placeholder="ahmed@school.edu.so"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adminPassword">Administrator Password *</Label>
                    <Input
                      id="adminPassword"
                      name="adminPassword"
                      type="password"
                      value={formData.adminPassword}
                      onChange={handleChange}
                      placeholder="password"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adminPhone">Administrator Phone *</Label>
                    <Input
                      id="adminPhone"
                      name="adminPhone"
                      type="tel"
                      value={formData.adminPhone}
                      onChange={handleChange}
                      placeholder="+252-61-234-5679"
                      required
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full text-white"
                size="lg"
                disabled={isLoading}
                style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
              >
                {isLoading ? "Loading..." : "Submit Registration"}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                By registering, you agree to our Terms of Service and Privacy Policy
              </p>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link href="/login" className="hover:underline" style={{ color: "#1B7F3D" }}>
                Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
