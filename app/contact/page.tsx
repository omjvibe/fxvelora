"use client"

import type React from "react"

import { Navbar } from "@/components/navbar"
import { Ticker } from "@/components/ticker"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, MapPin, Phone, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { useState } from "react"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setSubmittedMessage(null)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message")
      }

      setSubmittedMessage(
        data.message || "Thank you for contacting FXVelora. Our support team will respond shortly."
      )
      setFormData({ name: "", email: "", subject: "", message: "" })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send message")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <Ticker />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-5xl font-bold leading-tight text-foreground">Get in Touch</h1>
          <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
            Have questions about FXVelora? Reach out to our global support desk and we'll get back to you promptly.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="container mx-auto px-4 pb-24">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Contact Form */}
          <Card>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {submittedMessage && (
                  <div className="flex items-start gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <p>{submittedMessage}</p>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}

                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="How can we help?"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us more about your inquiry..."
                    rows={6}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <Mail className="h-10 w-10 text-primary" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">Email Us</h3>
                <p className="mt-2 text-sm text-muted-foreground">Our 24/7 corporate ticketing desk is ready to help.</p>
                <a
                  href="mailto:support@fxvelora.com"
                  className="mt-2 inline-block font-medium text-foreground hover:text-primary transition-colors"
                >
                  support@fxvelora.com
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <Phone className="h-10 w-10 text-primary" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">Call &amp; WhatsApp Us</h3>
                <p className="mt-2 text-sm text-muted-foreground">24/7 Priority Trading &amp; Client Support Desk</p>
                <div className="mt-2 flex flex-col gap-1">
                  <a
                    href="tel:+14255603050"
                    className="inline-block font-medium text-foreground hover:text-primary transition-colors"
                  >
                    +1 (425) 560-3050
                  </a>
                  <a
                    href="https://wa.me/14255603050"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs font-medium text-primary hover:underline"
                  >
                    Chat on WhatsApp &rarr;
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <MapPin className="h-10 w-10 text-primary" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">Corporate Registration</h3>
                <p className="mt-2 text-sm text-muted-foreground">Registered International Business Company</p>
                <p className="mt-2 font-medium text-foreground">
                  FX Velora LTD. (Reg. No. 20623 IBC 2012)
                  <br />
                  Griffith Corporate Centre, Beachmont
                  <br />
                  Kingstown, Saint Vincent &amp; the Grenadines
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
