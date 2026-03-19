import Link from "next/link"
import {
  Zap,
  Target,
  FileText,
  BarChart2,
  CheckCircle,
  Star,
  ArrowRight,
  Briefcase,
  Users,
  TrendingUp,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const features = [
  {
    icon: Target,
    title: "AI Match Scoring",
    description:
      "Our AI analyzes your profile against job requirements and gives you a match score from 0–100 so you only apply where you have the best chance.",
  },
  {
    icon: Zap,
    title: "Auto Apply",
    description:
      "Set your preferences and let HuntJob automatically apply to matching jobs daily. Wake up to new applications without lifting a finger.",
  },
  {
    icon: FileText,
    title: "Cover Letter Generator",
    description:
      "AI-crafted, personalized cover letters for every job. Each one highlights your most relevant skills and experience for that specific role.",
  },
  {
    icon: Sparkles,
    title: "Resume Tailoring",
    description:
      "Automatically tailor your resume for each job posting to pass ATS systems and get noticed by recruiters.",
  },
  {
    icon: CheckCircle,
    title: "Application Tracker",
    description:
      "Kanban-style board to track every application from Queued → Applied → Interview → Offer. Never lose track of an opportunity.",
  },
  {
    icon: BarChart2,
    title: "Analytics Dashboard",
    description:
      "Detailed insights into your job search performance, interview rates, offer rates, and AI-powered tips to improve your success.",
  },
]

const steps = [
  {
    step: "01",
    title: "Complete Your Profile",
    description:
      "Add your work experience, education, skills, and upload your resume. Our AI analyzes your profile to find the best job matches.",
  },
  {
    step: "02",
    title: "Set Your Preferences",
    description:
      "Choose your desired roles, locations, salary range, and job types. Enable auto-apply and set your daily application limit.",
  },
  {
    step: "03",
    title: "Get Hired",
    description:
      "HuntJob does the heavy lifting — finding jobs, scoring matches, writing cover letters, and applying on your behalf every day.",
  },
]

const pricingPlans = [
  {
    name: "Free",
    price: "PKR 0",
    usd: "$0",
    description: "Perfect for getting started with manual job tracking.",
    applications: "5 applications/month",
    features: [
      "5 applications per month",
      "Job search & browsing",
      "Basic profile setup",
      "Application tracking",
      "Email support",
    ],
    cta: "Get Started Free",
    href: "/register",
    popular: false,
    variant: "outline" as const,
  },
  {
    name: "Pro",
    price: "PKR 2,999",
    usd: "~$11/mo",
    description: "Supercharge your job search with full AI capabilities.",
    applications: "100 applications/month",
    features: [
      "100 applications per month",
      "AI cover letter generation",
      "AI resume tailoring",
      "Match score analysis",
      "Auto-apply feature",
      "Advanced filters",
      "Priority support",
    ],
    cta: "Start Pro",
    href: "/pricing",
    popular: true,
    variant: "default" as const,
  },
  {
    name: "Unlimited",
    price: "PKR 7,999",
    usd: "~$29/mo",
    description: "No limits — apply to every opportunity automatically.",
    applications: "Unlimited applications",
    features: [
      "Unlimited applications",
      "All Pro features",
      "Bulk auto-apply",
      "AI profile tips",
      "Priority queue",
      "Dedicated support",
      "Early access features",
    ],
    cta: "Go Unlimited",
    href: "/pricing",
    popular: false,
    variant: "outline" as const,
  },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-foreground">
              <Briefcase className="h-6 w-6 text-primary" />
              <span>HuntJob</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
              <Link href="#how-it-works" className="hover:text-foreground transition-colors">How it works</Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
            </nav>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Get Started Free</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="outline" className="mb-6 px-4 py-1.5 text-primary border-primary/30">
              <Sparkles className="h-3 w-3 mr-2" />
              AI-Powered Job Search
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-tight">
              Find Your Dream Job
              <span className="block text-primary">with AI Power</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed">
              HuntJob automatically finds matching jobs, writes personalized cover letters, tailors your resume, and applies on your behalf — while you focus on what matters most.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-base px-8 h-12" asChild>
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8 h-12" asChild>
                <Link href="#how-it-works">Watch Demo</Link>
              </Button>
            </div>

            {/* Social proof */}
            <div className="mt-16 flex flex-wrap justify-center gap-8 text-center">
              {[
                { icon: Users, value: "2,500+", label: "Active Users" },
                { icon: TrendingUp, value: "48,000+", label: "Applications Sent" },
                { icon: Star, value: "4.9/5", label: "User Rating" },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <Icon className="h-5 w-5 text-primary mb-1" />
                  <span className="text-2xl font-bold text-foreground">{value}</span>
                  <span className="text-sm text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-surface/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Everything you need to land your next job
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
                Powerful AI features that automate the tedious parts of job hunting so you can focus on the interviews.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="bg-surface border-border hover:border-primary/30 transition-colors group">
                  <CardHeader className="pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-3 group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold text-foreground">{title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                How HuntJob works
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
                Three simple steps to automate your entire job search process.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map(({ step, title, description }) => (
                <div key={step} className="relative text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 mx-auto mb-6">
                    <span className="text-2xl font-bold text-primary">{step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section id="pricing" className="py-24 bg-surface/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Simple, transparent pricing
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
                Choose the plan that fits your job search intensity. Pay via JazzCash, Easypaisa, SadaPay, or PayPak.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {pricingPlans.map((plan) => (
                <Card
                  key={plan.name}
                  className={`relative bg-surface border-border flex flex-col ${
                    plan.popular ? "border-primary ring-1 ring-primary" : ""
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="px-3 py-1">Most Popular</Badge>
                    </div>
                  )}
                  <CardHeader className="pb-4">
                    <p className="text-sm font-medium text-muted-foreground">{plan.name}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{plan.usd}</p>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-4">
                    <ul className="space-y-2">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-success shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-4">
                      <Button
                        variant={plan.popular ? "default" : "outline"}
                        className="w-full"
                        asChild
                      >
                        <Link href={plan.href}>{plan.cta}</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-8">
              Pakistani payment methods accepted.{" "}
              <Link href="/pricing" className="text-primary hover:underline">
                See full pricing details →
              </Link>
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
              Ready to land your dream job?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Join thousands of job seekers using HuntJob to automate their job search and land more interviews.
            </p>
            <Button size="lg" className="px-10 h-12 text-base" asChild>
              <Link href="/register">
                Start for Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <Link href="/" className="flex items-center gap-2 font-bold text-lg text-foreground mb-3">
                <Briefcase className="h-5 w-5 text-primary" />
                <span>HuntJob</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                AI-powered auto job applier. Find, match, and apply to jobs automatically. Built for Pakistani job seekers.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">Product</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link href="#how-it-works" className="hover:text-foreground transition-colors">How it works</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">Account</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link></li>
                <li><Link href="/register" className="hover:text-foreground transition-colors">Create account</Link></li>
                <li><Link href="/payment/submit" className="hover:text-foreground transition-colors">Make payment</Link></li>
              </ul>
            </div>
          </div>
          <Separator className="mb-6" />
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} HuntJob. All rights reserved.</p>
            <p>Made with ❤️ for Pakistani job seekers</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
