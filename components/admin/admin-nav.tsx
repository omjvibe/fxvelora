"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  Settings,
  LogOut,
  Shield,
  Menu,
  X,
  MessageSquare,
  FileText,
  Radio,
  UserCog,
  Wallet,
  Cpu,
  Coins,
  Activity,
  Sparkles,
  ChevronDown,
  Sun,
  Moon,
  Mail,
  type LucideIcon,
} from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

interface NavGroup {
  label: string
  icon: LucideIcon
  items: NavItem[]
}

type NavEntry = NavItem | NavGroup

function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry
}

export function AdminNav() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()

  const navEntries: NavEntry[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    {
      label: "Earn & Trade",
      icon: TrendingUp,
      items: [
        { href: "/admin/investments", label: "Investments", icon: TrendingUp },
        { href: "/admin/future-markets", label: "Future Markets", icon: Sparkles },
        { href: "/admin/stocks", label: "Stocks", icon: Coins },
        { href: "/admin/trades", label: "Trades", icon: UserCog },
        { href: "/admin/copy-experts", label: "Copy Experts", icon: Users },
        { href: "/admin/signal-providers", label: "Signal Providers", icon: Radio },
        { href: "/admin/signals", label: "Signals", icon: Radio },
        { href: "/admin/mining", label: "Mining", icon: Cpu },
        { href: "/admin/staking", label: "Staking", icon: Coins },
      ],
    },
    {
      label: "Finance",
      icon: Wallet,
      items: [
        { href: "/admin/deposits", label: "Deposits", icon: ArrowDownToLine },
        { href: "/admin/withdrawals", label: "Withdrawals", icon: ArrowUpFromLine },
        { href: "/admin/crypto-addresses", label: "Crypto Addresses", icon: Wallet },
      ],
    },
    { href: "/admin/user-activities", label: "User Activities", icon: Activity },
    { href: "/admin/kyc", label: "KYC", icon: Shield },
    { href: "/admin/mail", label: "Email Center", icon: Mail },
    { href: "/admin/support", label: "Support", icon: MessageSquare },
    { href: "/admin/blog", label: "Blog", icon: FileText },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ]

  useEffect(() => {
    const autoOpen: Record<string, boolean> = {}
    navEntries.forEach((entry) => {
      if (isGroup(entry)) {
        if (entry.items.some((item) => pathname === item.href || pathname.startsWith(item.href + "/"))) {
          autoOpen[entry.label] = true
        }
      }
    })
    setOpenGroups((prev) => ({ ...prev, ...autoOpen }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  const renderNavEntry = (entry: NavEntry, onClickMobile?: () => void) => {
    if (isGroup(entry)) {
      const isOpen = openGroups[entry.label] || false
      const hasActiveChild = entry.items.some((item) => pathname === item.href || pathname.startsWith(item.href + "/"))
      return (
        <div key={entry.label} className="space-y-1">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-muted/80 active:scale-[0.98]",
              hasActiveChild && "text-primary font-semibold"
            )}
            onClick={() => toggleGroup(entry.label)}
          >
            <span className="flex items-center gap-3">
              <entry.icon className="h-4 w-4" />
              {entry.label}
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")} />
          </Button>
          {isOpen && (
            <div className="ml-4 space-y-1 border-l border-border/60 pl-3 animate-in fade-in slide-in-from-top-1 duration-200">
              {entry.items.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} onClick={onClickMobile}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start gap-3 h-9 rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.98]",
                        isActive
                          ? "bg-primary text-primary-foreground dark:bg-white dark:text-black hover:bg-primary/90 dark:hover:bg-white/90 font-semibold shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )
    }

    const isActive = pathname === entry.href
    return (
      <Link key={entry.href} href={entry.href} onClick={onClickMobile}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
            isActive
              ? "bg-primary text-primary-foreground dark:bg-white dark:text-black hover:bg-primary/90 dark:hover:bg-white/90 font-semibold shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
          )}
        >
          <entry.icon className="h-4 w-4" />
          {entry.label}
        </Button>
      </Link>
    )
  }

  return (
    <>
      {/* Desktop Obsidian Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-border bg-sidebar md:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border px-5">
            <Link href="/admin" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00153a] shadow-sm transition-transform duration-200 group-hover:scale-105">
                <span className="font-mono text-sm font-bold text-white">
                  F<span className="text-emerald-400">V</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground leading-none">FXVelora Admin</span>
                <span className="text-[10px] font-mono text-muted-foreground mt-0.5">Control Center</span>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-8 w-8 rounded-full hover:bg-muted"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
          <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
            {navEntries.map((entry) => renderNavEntry(entry))}
          </nav>
          <div className="border-t border-border p-3">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive active:scale-[0.98]"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-border/80 bg-background/90 backdrop-blur-xl px-4 md:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00153a]">
            <span className="font-mono text-xs font-bold text-white">
              F<span className="text-emerald-400">V</span>
            </span>
          </div>
          <span className="font-bold text-foreground">FXVelora Admin</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-full border border-border bg-card"
            aria-label="Toggle theme"
          >
            {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 rounded-full border border-border bg-card"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-background/95 backdrop-blur-xl md:hidden animate-in fade-in duration-200" style={{ top: "64px" }}>
          <nav className="flex flex-col gap-1.5 p-4 pb-28">
            {navEntries.map((entry) => renderNavEntry(entry, () => setMobileMenuOpen(false)))}
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 rounded-xl text-destructive mt-2"
              onClick={() => {
                setMobileMenuOpen(false)
                handleLogout()
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      )}

      {/* Mobile Floating Pill Dock */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full bg-[#111318]/95 backdrop-blur-xl border border-white/10 px-2.5 py-2 shadow-2xl md:hidden">
        {[
          { href: "/admin", icon: LayoutDashboard, label: "Admin" },
          { href: "/admin/users", icon: Users, label: "Users" },
          { href: "/admin/deposits", icon: ArrowDownToLine, label: "Deposits" },
          { href: "/admin/withdrawals", icon: ArrowUpFromLine, label: "Withdrawals" },
          { href: "/admin/settings", icon: Settings, label: "Settings" },
        ].map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href} aria-label={item.label}>
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 active:scale-90",
                  isActive
                    ? "bg-white text-[#090a0d] shadow-md scale-105"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                )}
              >
                <item.icon className="h-5 w-5" />
              </div>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
