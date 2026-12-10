"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X, Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"
import { usePathname } from "next/navigation"

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/services", label: "Services" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl transition-colors">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="FXVelora Logo"
              className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105 dark:bg-white/95 dark:px-2.5 dark:py-0.5 dark:rounded-lg"
            />
            <span className="sr-only">FXVelora</span>
          </Link>

          <a
            href="tel:+14255603050"
            className="hidden xl:inline-flex items-center text-xs font-mono text-muted-foreground hover:text-foreground transition-colors pl-4 border-l border-border"
          >
            +1 (425) 560-3050
          </a>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-border/70 bg-card/70 px-2 py-1 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-primary-foreground dark:bg-white dark:text-black shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Actions (Language Selector, Theme Toggle, Auth, Mobile Menu) */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="gtranslate_wrapper" />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="h-9 w-9 rounded-full border border-border/70 bg-card/60 hover:bg-muted transition-all active:scale-90"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              className="h-9 rounded-full px-4 text-xs font-semibold hover:bg-muted bento-press"
              asChild
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button
              className="h-9 rounded-full px-5 text-xs font-bold bg-[#027801] hover:bg-[#025e01] text-white shadow-sm bento-press"
              asChild
            >
              <Link href="/auth/signup">Get Started</Link>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 rounded-full border border-border/70 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-background/95 backdrop-blur-xl md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="container mx-auto flex flex-col gap-2 p-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? "bg-primary/10 text-primary font-semibold" : "text-foreground/80 hover:bg-muted"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="flex flex-col gap-2 pt-3 mt-1 border-t border-border">
              <Button variant="outline" asChild className="w-full rounded-full">
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button asChild className="w-full rounded-full bg-[#027801] hover:bg-[#025e01] text-white">
                <Link href="/auth/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
