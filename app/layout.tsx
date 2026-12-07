import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/lib/theme-provider"
import { SmartSuppChat } from "@/components/smartsupp-chat"
import { GTranslate } from "@/components/gtranslate"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fxvelora.com"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FXVelora - Global Investment & Trading Platform",
    template: "%s | FXVelora",
  },
  description:
    "Trade smarter, invest better with FXVelora. Access global forex, crypto, equities, copy trading, and institutional-grade market tools at fxvelora.com.",
  applicationName: "FXVelora",
  keywords: [
    "FXVelora",
    "fxvelora.com",
    "forex trading",
    "crypto investment",
    "copy trading",
    "trading signals",
    "institutional investment platform",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "FXVelora",
    title: "FXVelora - Global Investment & Trading Platform",
    description:
      "Trade smarter, invest better with FXVelora. Access global markets with institutional-grade tools, copy trading, and premium signals.",
    images: [{ url: "/logo.png", alt: "FXVelora" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FXVelora - Global Investment & Trading Platform",
    description:
      "Trade smarter, invest better with FXVelora. Access global markets with institutional-grade tools, copy trading, and premium signals.",
    images: ["/logo.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-right" />
          <Analytics />
          <SmartSuppChat />
          <GTranslate />
        </ThemeProvider>
      </body>
    </html>
  )
}
