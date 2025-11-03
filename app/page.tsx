"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LanguageSwitcher } from "@/components/language-switcher"
import {
  Users,
  ClipboardCheck,
  BarChart3,
  BookOpen,
  Calendar,
  MessageSquare,
  DollarSign,
  FileText,
  Settings,
  Shield,
  Smartphone,
  ArrowRight,
  Star,
  CheckCircle2,
  TrendingUp,
  Award,
  Clock,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function HomePage() {
  const { user, t } = useAuth()
  const router = useRouter()
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallButton, setShowInstallButton] = useState(false)

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallButton(true)
    }

    window.addEventListener("beforeinstallprompt", handler)

    return () => {
      window.removeEventListener("beforeinstallprompt", handler)
    }
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === "accepted") {
        setDeferredPrompt(null)
        setShowInstallButton(false)
      }
    } else {
      // For iOS or browsers that don't support beforeinstallprompt
      alert(
        "Sidee loo rakibo app-ka:\n\n" +
          "iPhone/iPad:\n" +
          "1. Riix Share button (calaamadda sare)\n" +
          '2. Dooro "Add to Home Screen"\n' +
          '3. Riix "Add"\n\n' +
          "Android:\n" +
          "1. Fur menu-ga browser-ka\n" +
          '2. Dooro "Install app" ama "Add to Home screen"\n\n' +
          "Computer:\n" +
          "1. Eeg address bar-ka\n" +
          "2. Riix install icon-ka (+ ama computer icon)\n" +
          '3. Riix "Install"',
      )
    }
  }

  useEffect(() => {
    // Redirect authenticated users to their dashboard
    if (user) {
      if (user.role === "super_admin") {
        router.push("/super-admin")
      } else if (user.role === "school_admin") {
        router.push("/school-admin")
      } else if (user.role === "teacher") {
        router.push("/teacher")
      }
    }
  }, [user, router])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000) // Change every 5 seconds

    return () => clearInterval(timer)
  }, [])

  if (user) {
    return null // Will redirect
  }

  const testimonials = [
    {
      name: "Maxamed Cabdi Xasan",
      role: "Mudane Dugsiga Hodan",
      school: "Dugsiga Hodan Secondary School",
      content:
        "Ikaabe waxay noo fududeysay maamulka dugsiga. Hadda waxaan si fudud u raacnaa ardayda, macalimiinta iyo lacagaha. Waa nidaam aad u wanaagsan!",
      rating: 5,
    },
    {
      name: "Faadumo Maxamed Cali",
      role: "Macalin",
      school: "Dugsiga Xamar Academy",
      content:
        "Qaybta dhibcaha iyo attendance-ka waa mid aad u sahlan. Waxaan ku heli karaa xogta ardayda dhamaan si degdeg ah. Mahadsanid Ikaabe!",
      rating: 5,
    },
    {
      name: "Cabdiraxmaan Yuusuf Axmed",
      role: "Mudane Dugsiga",
      school: "Mogadishu International School",
      content:
        "Systemkan wuxuu noo badbaadiyay waqti badan. Wax walba waa digital oo waxaan heli karnaa reports dhamaan. Waa mid casri ah!",
      rating: 5,
    },
    {
      name: "Xaliimo Cabdullahi Nuur",
      role: "Macalin Sare",
      school: "Dugsiga Banadir",
      content:
        "Ikaabe waxay ka dhigtay in aan si fudud u maamulo fasalka. Ardayda iyo waalidkooduba way ku faraxsan yihiin nidaamkan.",
      rating: 5,
    },
    {
      name: "Axmed Maxamed Faarax",
      role: "Mudane Dugsiga",
      school: "Hargeisa Academy",
      content:
        "Waxaan isticmaalnay systems badan, laakiin Ikaabe waa tan ugu fiican. Waa mid Soomaali ah oo nagu qoran luqadeena!",
      rating: 5,
    },
    {
      name: "Caasha Cali Maxamed",
      role: "Macalin",
      school: "Dugsiga Kismayo",
      content:
        "Qaybta SMS-ka waxay noo fududeysay in aan la xiriirno waalidka. Waxaan u diri karnaa farriimo degdeg ah. Aad ayey u fiican tahay!",
      rating: 5,
    },
    {
      name: "Cabdirashiid Xasan Cali",
      role: "Mudane Dugsiga",
      school: "Bosaso International School",
      content:
        "Ikaabe waxay noo keentay nidaam wanaagsan oo aan ku maamulno dugsiga. Lacagaha, ardayda, macalimiinta - wax walba waa organized!",
      rating: 5,
    },
    {
      name: "Maryan Axmed Cabdi",
      role: "Macalin Sare",
      school: "Dugsiga Galkacyo",
      content:
        "Systemkan wuxuu sahlay shaqada macalimiinta. Hadda waxaan si fudud u gelino dhibcaha iyo attendance-ka. Waa mid hufan!",
      rating: 5,
    },
    {
      name: "Maxamuud Cabdullahi Yuusuf",
      role: "Mudane Dugsiga",
      school: "Dugsiga Burco",
      content:
        "Ikaabe waa investment fiican. Waxay noo badbaadisay lacag iyo waqti. Dugsiyada kale waxaan ku talinayaa inay isticmaalaan!",
      rating: 5,
    },
    {
      name: "Sahra Maxamed Xasan",
      role: "Macalin",
      school: "Dugsiga Berbera",
      content:
        "Waxaan jeclahay sida loo isticmaalo Ikaabe. Waa mid fudud oo aan u baahnayn tababar badan. Mahadsanid team-ka Ikaabe!",
      rating: 5,
    },
  ]

  const services = [
    {
      icon: Users,
      title: "Maamulka Ardayda",
      titleEn: "Student Management",
      description: "Maamul buuxa oo ku saabsan xogta ardayda, diwaanka, iyo raadraaca horumarkooda waxbarasho.",
      image: "/diverse-students-classroom.png",
    },
    {
      icon: ClipboardCheck,
      title: "Attendance System",
      titleEn: "Attendance Tracking",
      description:
        "Nidaam casri ah oo lagu raaco maalmaha ardaydu yimaadaan iyo kuwa maqan, oo si toos ah u soo baxa reports.",
      image: "/teacher-taking-attendance.jpg",
    },
    {
      icon: BarChart3,
      title: "Maamulka Dhibcaha",
      titleEn: "Grades Management",
      description:
        "Geli, maamul, oo soo saar dhibcaha ardayda si fudud. Macalimiintu waxay gelin karaan dhibcaha online.",
      image: "/student-grades-report-card.jpg",
    },
    {
      icon: BookOpen,
      title: "Maamulka Fasalada",
      titleEn: "Class Management",
      description: "Abaabul fasalada, u qeybinta macalimiinta, iyo maamulka jadwalka waxbarashada.",
      image: "/classroom.png",
    },
    {
      icon: DollarSign,
      title: "Maamulka Lacagaha",
      titleEn: "Fee Management",
      description: "Raaci lacagaha dugsiga, biilasha, iyo bixinada waalidka si fudud oo digital ah.",
      image: "/payment-and-money-management.jpg",
    },
    {
      icon: MessageSquare,
      title: "SMS Notifications",
      titleEn: "SMS Communication",
      description: "U dir farriimo SMS ah waalidka iyo macalimiinta si degdeg ah. La xiriir dadka dhamaan hal mar.",
      image: "/mobile-phone-with-messages.jpg",
    },
    {
      icon: FileText,
      title: "Reports & Analytics",
      titleEn: "Detailed Reports",
      description: "Hel reports faahfaahsan oo ku saabsan ardayda, macalimiinta, lacagaha iyo wax kasta oo kale.",
      image: "/business-analytics-dashboard.png",
    },
    {
      icon: Calendar,
      title: "Jadwalka Dugsiga",
      titleEn: "School Schedule",
      description: "Samee oo maamul jadwalka fasalada, imtixaanada, iyo dhacdooyinka dugsiga.",
      image: "/school-calendar-and-schedule.jpg",
    },
    {
      icon: Settings,
      title: "Customization",
      titleEn: "Custom Settings",
      description: "U habeey systemka sida dugsigaagu u baahan yahay. Badal logo, colors, iyo settings kale.",
      image: "/settings-customization.png",
    },
  ]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12">
                <Image
                  src="/images/design-mode/ikaabe%20logo.jpeg"
                  alt="Ikaabe Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <span className="text-2xl font-bold" style={{ color: "#1B7F3D" }}>
                  Ikaabe
                </span>
                <p className="text-xs" style={{ color: "#F39C12" }}>
                  School Management System
                </p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#services" className="text-sm font-medium text-gray-600 hover:text-[#1B7F3D] transition-colors">
                Adeegyada
              </a>
              <a href="#features" className="text-sm font-medium text-gray-600 hover:text-[#1B7F3D] transition-colors">
                Features
              </a>
              <a
                href="#testimonials"
                className="text-sm font-medium text-gray-600 hover:text-[#1B7F3D] transition-colors"
              >
                Marqaatiyaal
              </a>
              <a href="#contact" className="text-sm font-medium text-gray-600 hover:text-[#1B7F3D] transition-colors">
                Nala Soo Xiriir
              </a>
              <Button
                onClick={handleInstallClick}
                size="sm"
                className="gap-2"
                style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
              >
                <Download className="h-4 w-4" />
                Rakib App-ka
              </Button>
              <LanguageSwitcher />
              <Link href="/login">
                <Button
                  variant="outline"
                  className="border-[#1B7F3D] text-[#1B7F3D] hover:bg-[#1B7F3D] hover:text-white bg-transparent"
                >
                  {t("login")}
                </Button>
              </Link>
              <Link href="/register">
                <Button style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}>
                  {t("getStarted")}
                </Button>
              </Link>
            </nav>
            <div className="flex md:hidden items-center gap-2">
              <Button
                onClick={handleInstallClick}
                size="sm"
                className="gap-1"
                style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
              >
                <Download className="h-4 w-4" />
                Rakib
              </Button>
              <LanguageSwitcher />
              <Link href="/login">
                <Button size="sm" style={{ backgroundColor: "#1B7F3D" }}>
                  {t("login")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute top-0 left-0 w-96 h-96 rounded-full blur-3xl opacity-20 animate-blob"
            style={{ backgroundColor: "#1B7F3D" }}
          />
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-20 animate-blob animation-delay-2000"
            style={{ backgroundColor: "#F39C12" }}
          />
          <div
            className="absolute bottom-0 left-1/2 w-96 h-96 rounded-full blur-3xl opacity-20 animate-blob animation-delay-4000"
            style={{ backgroundColor: "#1B7F3D" }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            {/* Left column: Text content */}
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-balance">
                <span style={{ color: "#1B7F3D" }}>Nidaamka Maamulka Dugsiyada</span>
                <br />
                <span style={{ color: "#F39C12" }}>Ugu Casrisan Soomaaliya</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 mb-8 text-pretty leading-relaxed">
                Maamul dugsigaaga si fudud, casri ah, oo digital ah. Raaci ardayda, macalimiinta, lacagaha, dhibcaha iyo
                wax kasta oo kale hal meel.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="gap-2 text-lg px-8 py-6"
                    style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
                  >
                    Bilow Hadda
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="#services">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 py-6 border-2 bg-transparent"
                    style={{ borderColor: "#1B7F3D", color: "#1B7F3D" }}
                  >
                    Baro Wax Badan
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-lg border-2" style={{ borderColor: "#1B7F3D" }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: "#1B7F3D" }}>
                    500+
                  </div>
                  <div className="text-sm text-gray-600">Ardayda</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-lg border-2" style={{ borderColor: "#F39C12" }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: "#F39C12" }}>
                    50+
                  </div>
                  <div className="text-sm text-gray-600">Macalimiinta</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-lg border-2" style={{ borderColor: "#1B7F3D" }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: "#1B7F3D" }}>
                    10+
                  </div>
                  <div className="text-sm text-gray-600">Dugsiyada</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-lg border-2" style={{ borderColor: "#F39C12" }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: "#F39C12" }}>
                    99%
                  </div>
                  <div className="text-sm text-gray-600">Ku Faraxsan</div>
                </div>
              </div>
            </div>

            {/* Right column: Image */}
            <div className="relative">
              <div className="relative h-[500px] md:h-[600px] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/modern-school-with-students-and-teachers.jpg"
                  alt="Ikaabe School Management System"
                  fill
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 opacity-10"
                  style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
                />
              </div>
              {/* Floating card overlay */}
              <div
                className="absolute -bottom-6 -left-6 bg-white rounded-xl p-6 shadow-2xl border-2 max-w-xs"
                style={{ borderColor: "#1B7F3D" }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#1B7F3D" }}
                  >
                    <CheckCircle2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-lg mb-2" style={{ color: "#1B7F3D" }}>
                      100% Digital
                    </div>
                    <div className="text-sm text-gray-600">Wax walba waa online</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: "#1B7F3D" }}>
              Adeegyadeena
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Waxaan bixinaa adeegyo dhamaystiran oo ku saabsan maamulka dugsiyada. Wax walba oo aad u baahan tahay waa
              halkan.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {services.map((service, index) => (
              <Card
                key={index}
                className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 hover:scale-105"
                style={{ borderColor: index % 2 === 0 ? "#1B7F3D" : "#F39C12" }}
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <Image src={service.image || "/placeholder.svg"} alt={service.title} fill className="object-cover" />
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      background:
                        index % 2 === 0
                          ? "linear-gradient(135deg, #1B7F3D 0%, transparent 100%)"
                          : "linear-gradient(135deg, #F39C12 0%, transparent 100%)",
                    }}
                  />
                </div>
                <CardHeader>
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: index % 2 === 0 ? "#1B7F3D" : "#F39C12" }}
                  >
                    <service.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl" style={{ color: "#1B7F3D" }}>
                    {service.title}
                  </CardTitle>
                  <CardDescription className="text-gray-600 leading-relaxed">{service.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: "#1B7F3D" }}>
              Sababaha Dugsiyadu Nagu Doorteen
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Ikaabe waa nidaamka ugu fiican ee maamulka dugsiyada Soomaaliya. Waxaan leenahay wax walba oo aad u baahan
              tahay.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            <Card className="text-center hover:shadow-xl transition-all duration-300 border-2 hover:scale-105 bg-gradient-to-br from-white to-green-50">
              <CardHeader>
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: "#1B7F3D" }}
                >
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <CardTitle style={{ color: "#1B7F3D" }}>Ammaan Buuxa</CardTitle>
                <CardDescription>Xogta dugsigaaga waa mid aad u badbaadsan oo aan qof kale arki karin.</CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-xl transition-all duration-300 border-2 hover:scale-105 bg-gradient-to-br from-white to-orange-50">
              <CardHeader>
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: "#F39C12" }}
                >
                  <Smartphone className="h-8 w-8 text-white" />
                </div>
                <CardTitle style={{ color: "#F39C12" }}>Mobile Ready</CardTitle>
                <CardDescription>
                  Isticmaal qalabka kasta - computer, tablet, ama mobile phone. Waa mid responsive.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-xl transition-all duration-300 border-2 hover:scale-105 bg-gradient-to-br from-white to-green-50">
              <CardHeader>
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: "#1B7F3D" }}
                >
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <CardTitle style={{ color: "#1B7F3D" }}>Degdeg & Fudud</CardTitle>
                <CardDescription>
                  Systemka waa mid aad u degdeg ah oo aan culeys lahayn. Wax walba waa fudud.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-xl transition-all duration-300 border-2 hover:scale-105 bg-gradient-to-br from-white to-orange-50">
              <CardHeader>
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: "#F39C12" }}
                >
                  <Award className="h-8 w-8 text-white" />
                </div>
                <CardTitle style={{ color: "#F39C12" }}>Luqadda Soomaaliga</CardTitle>
                <CardDescription>
                  Systemka wuxuu ku qoran yahay Soomaali iyo English. Dooro luqadda aad jeceshahay.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: "#1B7F3D" }}>
              Maxay Macaamiisheenu Ka Yiraahdeen
            </h2>
            <p className="text-base text-gray-600 max-w-3xl mx-auto">
              Dugsiyada Soomaaliya oo isticmaalaya Ikaabe waxay sheegeen in systemku uu badbaadiyay waqti iyo lacag
              badan.
            </p>
          </div>

          {/* Testimonials Slider */}
          <div className="max-w-4xl mx-auto relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
              >
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <Card
                      className="max-w-2xl mx-auto border-2 shadow-xl"
                      style={{ borderColor: index % 2 === 0 ? "#1B7F3D" : "#F39C12" }}
                    >
                      <div className="p-6 text-center">
                        <div className="flex justify-center mb-4">
                          <div
                            className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl"
                            style={{ backgroundColor: index % 2 === 0 ? "#1B7F3D" : "#F39C12" }}
                          >
                            {testimonial.name.charAt(0)}
                          </div>
                        </div>
                        <h3 className="text-xl font-bold mb-1" style={{ color: "#1B7F3D" }}>
                          {testimonial.name}
                        </h3>
                        <p className="text-base mb-1" style={{ color: "#F39C12" }}>
                          {testimonial.role}
                        </p>
                        <p className="text-xs text-gray-500 mb-3">{testimonial.school}</p>
                        <div className="flex gap-1 justify-center mb-4">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="h-5 w-5 fill-current" style={{ color: "#F39C12" }} />
                          ))}
                        </div>
                        <p className="text-gray-700 leading-relaxed italic text-base">"{testimonial.content}"</p>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation buttons */}
            <button
              onClick={prevTestimonial}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              style={{ backgroundColor: "#1B7F3D" }}
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={nextTestimonial}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              style={{ backgroundColor: "#F39C12" }}
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-5 w-5 text-white" />
            </button>

            {/* Dots indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    index === currentTestimonial ? "w-6" : "opacity-50"
                  }`}
                  style={{ backgroundColor: index % 2 === 0 ? "#1B7F3D" : "#F39C12" }}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: "#1B7F3D" }}>
                  Maxaa Naga Duwan?
                </h2>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#1B7F3D" }}
                    >
                      <CheckCircle2 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2" style={{ color: "#1B7F3D" }}>
                        100% Soomaali
                      </h3>
                      <p className="text-gray-600">
                        Waxaan nahay shirkad Soomaali ah oo fahamta baahiyaha dugsiyada Soomaaliya.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#F39C12" }}
                    >
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2" style={{ color: "#F39C12" }}>
                        Casri ah & Cusub
                      </h3>
                      <p className="text-gray-600">
                        Waxaan isticmaalnay technology ugu casrisan si aan u bixino adeegyo heer sare ah.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#1B7F3D" }}
                    >
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2" style={{ color: "#1B7F3D" }}>
                        Taageero 24/7
                      </h3>
                      <p className="text-gray-600">
                        Team-keenu waa diyaar in ay kaa caawiyaan waqti kasta oo aad u baahan tahay.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#F39C12" }}
                    >
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2" style={{ color: "#F39C12" }}>
                        Qiimo Jaban
                      </h3>
                      <p className="text-gray-600">
                        Qiimaha waa mid jaban oo ku habboon dugsiyada yaryar iyo kuwa waaweyn labadaba.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src="/modern-school-with-students-and-teachers.jpg"
                    alt="Ikaabe School System"
                    fill
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }} />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Ma Diyaar Tahay Inaad Bilowdo?</h2>
            <p className="text-xl mb-8 opacity-90">
              Ku biir dugsiyada Soomaaliya ee isticmaalaya Ikaabe si ay u maamulaan dugsiyada si casri ah.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button
                  size="lg"
                  className="gap-2 text-lg px-8 py-6 bg-white hover:bg-gray-100"
                  style={{ color: "#1B7F3D" }}
                >
                  Diiwaangeli Hadda
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="#contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6 border-2 border-white text-white hover:bg-white/10 bg-transparent"
                >
                  Nala Soo Xiriir
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="py-12 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-10 h-10">
                  <Image
                    src="/images/design-mode/ikaabe%20logo.jpeg"
                    alt="Ikaabe Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <div>
                  <span className="text-xl font-bold" style={{ color: "#1B7F3D" }}>
                    Ikaabe
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-400">
                Nidaamka maamulka dugsiyada ugu casrisan Soomaaliya. Maamul dugsigaaga si fudud oo digital ah.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4" style={{ color: "#F39C12" }}>
                Adeegyada
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Maamulka Ardayda
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Attendance System
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Maamulka Dhibcaha
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    SMS Notifications
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4" style={{ color: "#F39C12" }}>
                Shirkadda
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <a href="#testimonials" className="hover:text-white transition-colors">
                    Marqaatiyaal
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white transition-colors">
                    Diiwaangeli
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4" style={{ color: "#F39C12" }}>
                Nala Soo Xiriir
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Email: info@ikaabe.so</li>
                <li>Tel: +252 617222842</li>
                <li>Tel: +252 612268088</li>
                <li>Garbahareey Gedo, Somalia</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
            <p>&copy; 2025 Ikaabe School Management System. Xuquuqda oo dhan way dhawran yihiin.</p>
          </div>
        </div>
      </footer>

      {/* PWA Install Prompt */}
      {showInstallButton && (
        <Button
          onClick={handleInstallClick}
          size="lg"
          className="fixed bottom-4 right-4 gap-2"
          style={{ background: "linear-gradient(135deg, #1B7F3D 0%, #F39C12 100%)" }}
        >
          <Download className="h-5 w-5" />
          Rakib App-ka
        </Button>
      )}
    </div>
  )
}
