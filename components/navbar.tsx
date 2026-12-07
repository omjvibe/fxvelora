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
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-white/10 bg-white/95 dark:bg-[#0c1017]/95 backdrop-blur-md shadow-none transition-colors">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="FXVelora Logo"
              className="h-8 w-auto object-contain transition-transform group-hover:scale-105 dark:bg-white/95 dark:px-2 dark:py-0.5 dark:rounded-sm"
            />
            <span className="sr-only">FXVelora</span>
          </Link>

          <a
            href="tel:+12562867576"
            className="hidden xl:inline-flex items-center text-xs font-mono text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors pl-4 border-l border-gray-200 dark:border-white/10"
          >
            +1 (256) 286-7576
          </a>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-xs font-semibold tracking-wider uppercase transition-colors hover:text-gray-950 dark:hover:text-white py-1 ${
                  isActive
                    ? "text-gray-950 dark:text-white"
                    : "text-gray-600 dark:text-gray-400"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#027801] dark:bg-emerald-500" />
                )}
              </Link>
            )
          })}
        </div>

        {/* Actions (Language Selector, Theme Toggle, Auth, Mobile Menu) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Google Translate dropdown fixed in navbar */}
          <div className="gtranslate_wrapper" />

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="h-8 w-8 text-gray-600 hover:text-gray-950 hover:bg-black/5 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/5 rounded-none"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3">
            <Button
              variant="ghost"
              className="h-9 px-4 text-xs font-semibold uppercase tracking-wider text-gray-700 hover:text-gray-950 hover:bg-black/5 dark:text-gray-300 dark:hover:text-white dark:hover:bg-white/5 rounded-none"
              asChild
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button
              className="h-9 px-5 text-xs font-bold uppercase tracking-wider bg-[#027801] hover:bg-[#025e01] text-white rounded-none shadow-none"
              asChild
            >
              <Link href="/auth/signup">Get Started</Link>
            </Button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-gray-700 dark:text-gray-300 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0c1017] md:hidden">
          <div className="container mx-auto flex flex-col gap-4 p-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-gray-700 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100 dark:border-white/10">
              <Button variant="outline" asChild className="w-full rounded-none border-gray-200 dark:border-white/20">
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button asChild className="w-full bg-[#027801] hover:bg-[#025e01] text-white rounded-none">
                <Link href="/auth/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
