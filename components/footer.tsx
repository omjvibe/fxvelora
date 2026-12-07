import Link from "next/link"
import { Send, MessageCircle, Mail, Globe } from "lucide-react"

export function Footer() {
  const currentYear = new Date().getFullYear()

  const quickLinks = [
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Investment Plans", href: "/#plans" },
    { label: "Copy Trading", href: "/dashboard/copy-trading" },
    { label: "Signal Providers", href: "/dashboard/signals" },
  ]

  const resourceLinks = [
    { label: "FAQ", href: "/faq" },
    { label: "Buy Crypto", href: "/buy-crypto" },
    { label: "Contact", href: "/contact" },
    { label: "Support Desk", href: "/contact" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
  ]

  return (
    <footer className="w-full border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#080b11] text-gray-700 dark:text-gray-300 transition-colors">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Info */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/logo.png"
                alt="FXVelora Logo"
                className="h-8 w-auto object-contain dark:bg-white/95 dark:px-2 dark:py-0.5 dark:rounded-sm"
              />
              <span className="sr-only">FXVelora</span>
            </Link>
            <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400">
              Your trusted partner in global investment and institutional trading. Access elite tools, copy experts, and grow your wealth with confidence at fxvelora.com.
            </p>
            <div className="flex gap-4">
              <a
                href="https://fxvelora.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FXVelora Website"
                className="text-gray-500 hover:text-[#027801] dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/FXVelora"
                target="_blank"
                rel="noreferrer"
                aria-label="FXVelora Telegram"
                className="text-gray-500 hover:text-[#027801] dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/12562867576"
                target="_blank"
                rel="noreferrer"
                aria-label="FXVelora WhatsApp"
                className="text-gray-500 hover:text-[#027801] dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="mailto:support@fxvelora.com"
                aria-label="Email FXVelora Support"
                className="text-gray-500 hover:text-[#027801] dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-gray-950 dark:text-white font-bold">Quick Links</h3>
            <ul className="space-y-2 text-xs">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-gray-600 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-gray-950 dark:text-white font-bold">Resources</h3>
            <ul className="space-y-2 text-xs">
              {resourceLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-gray-600 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-gray-950 dark:text-white font-bold">Contact Us</h3>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li>FX Velora LTD. &middot; Global Financial Centre</li>
              <li>
                <a href="mailto:support@fxvelora.com" className="hover:text-[#027801] dark:hover:text-emerald-400 transition-colors">
                  support@fxvelora.com
                </a>
              </li>
              <li>
                <a href="tel:+12562867576" className="hover:text-[#027801] dark:hover:text-emerald-400 transition-colors">
                  +1 (256) 286-7576
                </a>
              </li>
              <li className="text-[#027801] dark:text-emerald-400 font-semibold">24/7 Priority Trading Desk</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-500 dark:text-gray-500">
          <p>© {currentYear} FXVelora (fxvelora.com). All rights reserved.</p>
          <p>FX Velora LTD. &middot; Reg. No. 20623 IBC 2012</p>
        </div>
      </div>
    </footer>
  )
}
