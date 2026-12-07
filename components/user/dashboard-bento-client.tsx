"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Wallet,
  TrendingUp,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Eye,
  EyeOff,
  Bell,
  Settings,
  Plus,
  ChevronRight,
  ChevronDown,
  Users,
  Radio,
  Cpu,
  Coins,
  PieChart,
  Sparkles,
  Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { TradingViewWidgetWrapper } from "@/components/tradingview-wrapper"
import { cn } from "@/lib/utils"

interface InvestmentItem {
  id: string
  amount: number
  current_return: number
  start_date: string
  investment_plans?: { name?: string; roi_percentage?: number } | null
}

interface TransactionItem {
  id: string
  type: string
  status: string
  amount: number
  created_at: string
}

interface DashboardBentoProps {
  userName: string
  userEmail: string
  balanceDeposit: number
  balanceProfit: number
  balanceBonus: number
  activeInvestmentsCount: number
  completedTrades: number
  requiredTrades: number
  kycStatus: string
  canTrade: boolean
  canWithdraw: boolean
  hasDeposited: boolean
  unreadNotifications: number
  investments: InvestmentItem[]
  recentTransactions: TransactionItem[]
}

const WEEK_DAYS = [
  { short: "Mo", label: "Monday", session: "London & NY Overlap · High FX Liquidity", focus: "Forex Majors & Indices" },
  { short: "Tu", label: "Tuesday", session: "Institutional Flow · Active Momentum", focus: "Equities & Crypto Spot" },
  { short: "We", label: "Wednesday", session: "Mid-Week Volatility · Macro Releases", focus: "Commodities & Gold" },
  { short: "Th", label: "Thursday", session: "Yield Settlement · Copy Desk Active", focus: "Copy Trading & Signals" },
  { short: "Fr", label: "Friday", session: "Weekly Close · Portfolio Rebalance", focus: "Futures & Risk Review" },
  { short: "Sa", label: "Saturday", session: "24/7 Digital Asset Liquidity", focus: "BTC, ETH, SOL & Staking" },
  { short: "Su", label: "Sunday", session: "Crypto & Server Mining Yield", focus: "Mining & AI Portfolios" },
]

export function DashboardBentoClient({
  userName,
  userEmail,
  balanceDeposit,
  balanceProfit,
  balanceBonus,
  activeInvestmentsCount,
  completedTrades,
  requiredTrades,
  kycStatus,
  canTrade,
  canWithdraw,
  hasDeposited,
  unreadNotifications,
  investments,
  recentTransactions,
}: DashboardBentoProps) {
  const totalBalance = balanceDeposit + balanceProfit + balanceBonus
  const totalCurrentReturn = investments.reduce((acc, item) => acc + Number(item.current_return || 0), 0)

  const [hideBalances, setHideBalances] = useState(false)
  const [walletModeIndex, setWalletModeIndex] = useState(0)
  const [miniCardMode, setMiniCardMode] = useState<"returns" | "plans">("returns")

  const currentJsDay = new Date().getDay() // 0 = Sun, 1 = Mon...
  const defaultDayIdx = currentJsDay === 0 ? 6 : currentJsDay - 1
  const [selectedDayIdx, setSelectedDayIdx] = useState(defaultDayIdx)

  const walletModes = [
    { label: "Main Portfolio", value: totalBalance, sub: `Deposit $${balanceDeposit.toFixed(0)} · Profit $${balanceProfit.toFixed(0)}` },
    { label: "Deposit Wallet", value: balanceDeposit, sub: "Available capital for trading & plans" },
    { label: "Trading Profit", value: balanceProfit, sub: "Realized earnings & portfolio yields" },
    { label: "Bonus Vault", value: balanceBonus, sub: "Promotional & referral rewards" },
  ]
  const currentWallet = walletModes[walletModeIndex]

  const formatMoney = (val: number) =>
    hideBalances
      ? "••••••"
      : `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const kycApproved = kycStatus === "approved"
  const initials = (userName || "TR")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const firstName = (userName || "Trader").split(" ")[0]
  const tradeProgress = Math.min(100, Math.round((completedTrades / Math.max(1, requiredTrades)) * 100))

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1440px] space-y-6">
        {/* ===================================================== */}
        {/* MOBILE CRYPTO-WALLET HERO (Inspired by Reference 2)   */}
        {/* ===================================================== */}
        <div className="space-y-5 md:hidden animate-in fade-in duration-300">
          {/* Curved Obsidian Hero Wallet Card */}
          <div className="bento-obsidian rounded-[28px] p-6 text-white shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white border border-white/15">
                  {initials}
                </div>
                <div>
                  <p className="text-xs text-white/60">Welcome back</p>
                  <p className="text-sm font-semibold leading-tight">{firstName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHideBalances((v) => !v)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/15 text-white/80 transition-all active:scale-90"
                  aria-label={hideBalances ? "Show balances" : "Hide balances"}
                >
                  {hideBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={() => setWalletModeIndex((i) => (i + 1) % walletModes.length)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3 py-1 text-xs font-medium text-white/90 transition-all active:scale-95"
              >
                <span>{currentWallet.label}</span>
                <ChevronDown className="h-3.5 w-3.5 text-white/70" />
              </button>

              <p className="text-4xl font-bold tracking-tight tabular-nums pt-1">
                {formatMoney(currentWallet.value)}
              </p>
              <p className="text-xs text-white/55 font-mono">{currentWallet.sub}</p>
            </div>

            {/* 3 Quick Action Pills (Receive / + / Send) */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                href="/dashboard/deposits"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-all active:scale-95"
              >
                <ArrowDownRight className="h-3.5 w-3.5 text-emerald-400" />
                <span>Deposit</span>
              </Link>
              <Link
                href="/dashboard/investments"
                aria-label="Invest or Trade"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/20 hover:bg-emerald-500/30 text-white transition-all active:scale-90 shadow-lg"
              >
                <Plus className="h-5 w-5 text-emerald-300" />
              </Link>
              <Link
                href="/dashboard/withdrawals"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-all active:scale-95"
              >
                <ArrowUpRight className="h-3.5 w-3.5 text-amber-300" />
                <span>Withdraw</span>
              </Link>
            </div>

            {/* Synchronized Status Pill */}
            <div className="mt-5 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-[11px] font-medium text-white/80">
                <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-live-dot" />
                <span>Synchronized &middot; FXVelora Live</span>
              </div>
            </div>
          </div>

          {/* Mobile Portfolio Horizontal Strip */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-foreground">Portfolio</h2>
              <Link
                href="/dashboard/portfolio"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
              {/* Interactive Mini Dark Yield Card */}
              <button
                type="button"
                onClick={() => setMiniCardMode((m) => (m === "returns" ? "plans" : "returns"))}
                className="bento-obsidian min-w-[140px] snap-start rounded-2xl p-4 text-left text-white shrink-0 transition-transform active:scale-95"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono uppercase text-emerald-400">
                    {miniCardMode === "returns" ? "Live Yield" : "Active Plans"}
                  </span>
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <p className="text-lg font-bold tabular-nums">
                  {miniCardMode === "returns" ? formatMoney(totalCurrentReturn) : `${activeInvestmentsCount} Plans`}
                </p>
                <p className="text-[10px] text-white/50 mt-0.5">Tap to switch</p>
              </button>

              {[
                { label: "Trading Profit", val: formatMoney(balanceProfit), sub: "Net Earnings", href: "/dashboard/trade", icon: BarChart3, color: "bg-emerald-500/15 text-emerald-500" },
                { label: "Investments", val: `${activeInvestmentsCount} Active`, sub: "Yield Portfolios", href: "/dashboard/investments", icon: PieChart, color: "bg-teal-500/15 text-teal-500" },
                { label: "Copy Experts", val: "Auto-Copy", sub: "Top Traders", href: "/dashboard/copy-trading", icon: Users, color: "bg-amber-500/15 text-amber-500" },
                { label: "Future Markets", val: "AI Stacks", sub: "Thematic", href: "/dashboard/future-markets", icon: Sparkles, color: "bg-indigo-500/15 text-indigo-400" },
              ].map((card) => (
                <Link
                  key={card.label}
                  href={card.href}
                  className="bento-card min-w-[165px] snap-start p-4 shrink-0 flex flex-col justify-between active:scale-95"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", card.color)}>
                      <card.icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{card.label}</p>
                      <p className="text-[10px] text-muted-foreground">{card.sub}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-foreground tabular-nums">{card.val}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ===================================================== */}
        {/* MAIN DESKTOP BENTO + SHARED ALERTS & CHARTS           */}
        {/* ===================================================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT / MAIN 8-COLUMN WORKSPACE */}
          <div className="xl:col-span-8 space-y-6">
            {/* Desktop Header (hidden on mobile since mobile has Hero Wallet) */}
            <div className="hidden md:flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                  Welcome back, {firstName}!
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Track your portfolio, live markets, and daily yields in one place.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setHideBalances((v) => !v)}
                  className="h-10 w-10 rounded-full bento-press"
                  title={hideBalances ? "Show balances" : "Hide balances"}
                >
                  {hideBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Link
                  href="/dashboard/notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card hover:bg-muted transition-all bento-press"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {unreadNotifications}
                    </span>
                  )}
                </Link>
                <Link
                  href="/dashboard/settings"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card hover:bg-muted transition-all bento-press"
                  aria-label="Settings"
                >
                  <Settings className="h-4 w-4" />
                </Link>
                <Button asChild className="rounded-full px-5 bento-press">
                  <Link href="/dashboard/deposits">Deposit</Link>
                </Button>
                <Button variant="outline" asChild className="rounded-full px-5 bento-press">
                  <Link href="/dashboard/withdrawals">Withdraw</Link>
                </Button>
              </div>
            </div>

            {/* Account Alerts (Shared across mobile & desktop) */}
            {(!canTrade || (hasDeposited && (completedTrades < 2 || !canWithdraw)) || !kycApproved) && (
              <div className="space-y-3">
                {!canTrade && (
                  <div className="bento-card border-destructive/40 bg-destructive/5 p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 shrink-0 text-destructive mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Trading Restricted</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Contact support or make a deposit to activate live trading on your account.
                      </p>
                    </div>
                    <Button size="sm" variant="outline" className="rounded-full" asChild>
                      <Link href="/dashboard/deposits">Deposit</Link>
                    </Button>
                  </div>
                )}

                {hasDeposited && (completedTrades < 2 || !canWithdraw) && (
                  <div className="bento-card border-amber-500/40 bg-amber-500/5 p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Withdrawal Locked</p>
                      {completedTrades < 2 ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Complete at least 2 trades to unlock withdrawals. Progress: {completedTrades}/2
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Withdrawals are temporarily disabled. Contact FXVelora support for assistance.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {!kycApproved && (
                  <div className="bento-card border-emerald-500/30 bg-emerald-500/5 p-4 flex items-center gap-3">
                    <Shield className="h-5 w-5 shrink-0 text-emerald-500" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Complete Identity Verification</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Verify your KYC documents to unlock unrestricted withdrawals.
                      </p>
                    </div>
                    <Button size="sm" className="rounded-full" asChild>
                      <Link href="/dashboard/kyc">Verify Now</Link>
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* 3 Vibrant Bento KPI Stat Tiles (Desktop Reference 1) */}
            <div className="hidden md:grid grid-cols-3 gap-4">
              <div className="bento-tile-mint rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold opacity-80">Total Balance</span>
                  <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">USD</span>
                </div>
                <div className="flex items-end justify-between mt-4">
                  <div>
                    <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums">
                      {formatMoney(totalBalance)}
                    </p>
                    <p className="text-[11px] font-medium opacity-75 mt-0.5">Available equity</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#071316] text-white">
                    <Wallet className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="bento-tile-emerald rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold opacity-80">Trading Profit</span>
                  <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">Live</span>
                </div>
                <div className="flex items-end justify-between mt-4">
                  <div>
                    <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums">
                      {formatMoney(balanceProfit)}
                    </p>
                    <p className="text-[11px] font-medium opacity-75 mt-0.5">Realized &amp; yields</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#06160b] text-white">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="bento-tile-amber rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold opacity-80">Deposit &amp; Bonus</span>
                  <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">
                    +{formatMoney(balanceBonus)}
                  </span>
                </div>
                <div className="flex items-end justify-between mt-4">
                  <div>
                    <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums">
                      {formatMoney(balanceDeposit)}
                    </p>
                    <p className="text-[11px] font-medium opacity-75 mt-0.5">Main deposit vault</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#171204] text-white">
                    <Coins className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>

            {/* Middle 2-Column Bento Row (Active Investments + Portfolio Overview) */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* Active Investments List Card */}
              <div className="bento-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-foreground">Active Investments</h2>
                    <p className="text-xs text-muted-foreground">{activeInvestmentsCount} active portfolios</p>
                  </div>
                  <Button variant="ghost" size="sm" className="rounded-full text-xs" asChild>
                    <Link href="/dashboard/investments">View all</Link>
                  </Button>
                </div>

                {investments.length > 0 ? (
                  <div className="space-y-2.5">
                    {investments.slice(0, 3).map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3.5 py-3 transition-colors hover:bg-muted/60"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                            <TrendingUp className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {inv.investment_plans?.name || "Investment Plan"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Started {new Date(inv.start_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <p className="text-sm font-bold text-foreground tabular-nums">
                            {formatMoney(Number(inv.amount || 0))}
                          </p>
                          <p className="text-xs font-semibold text-emerald-500 tabular-nums">
                            +{formatMoney(Number(inv.current_return || 0))}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border p-6 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">No active investments yet</p>
                    <Button size="sm" className="rounded-full" asChild>
                      <Link href="/dashboard/investments">Start Investing</Link>
                    </Button>
                  </div>
                )}
              </div>

              {/* Account & Trading Overview Card */}
              <div className="bento-card p-5 flex flex-col justify-between space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-foreground">Account Overview</h2>
                    <p className="text-xs text-muted-foreground">Trading &amp; compliance status</p>
                  </div>
                  <Button size="sm" className="rounded-full bg-[#eac15a] hover:bg-[#dfb244] text-[#171204] font-bold bento-press" asChild>
                    <Link href="/dashboard/portfolio">
                      Portfolio <ChevronRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
                    <p className="text-xs text-muted-foreground">Completed Trades</p>
                    <p className="mt-1 text-2xl font-extrabold text-foreground tabular-nums">
                      {completedTrades}
                      <span className="text-sm font-normal text-muted-foreground">/{requiredTrades}</span>
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${tradeProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5 flex flex-col justify-between">
                    <p className="text-xs text-muted-foreground">KYC Status</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                          kycApproved
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-amber-500/15 text-amber-500"
                        )}
                      >
                        {kycApproved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                        {kycStatus || "Pending"}
                      </span>
                    </div>
                    <Link
                      href="/dashboard/kyc"
                      className="text-[11px] font-medium text-primary hover:underline mt-2 inline-block"
                    >
                      {kycApproved ? "Verified profile" : "Complete verification →"}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-muted/40 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">Live Portfolio Yield</span>
                  <span className="font-bold text-emerald-500 tabular-nums">+{formatMoney(totalCurrentReturn)}</span>
                </div>
              </div>
            </div>

            {/* Live Market Chart Card */}
            <div className="bento-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground">Live Market Chart</h2>
                    <p className="text-xs text-muted-foreground">Real-time institutional market feed</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="rounded-full text-xs" asChild>
                  <Link href="/dashboard/trade">Open Desk</Link>
                </Button>
              </div>
              <TradingViewWidgetWrapper />
            </div>

            {/* Recent Transactions Bento List */}
            <div className="bento-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-foreground">Recent Transactions</h2>
                <Link href="/dashboard/deposits" className="text-xs font-medium text-primary hover:underline">
                  Manage wallet
                </Link>
              </div>

              {recentTransactions.length > 0 ? (
                <div className="space-y-2.5">
                  {recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-4 py-3 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full",
                            tx.type === "deposit" || tx.type === "profit"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : tx.type === "withdrawal"
                                ? "bg-rose-500/15 text-rose-500"
                                : "bg-primary/15 text-primary"
                          )}
                        >
                          {tx.type === "deposit" || tx.type === "profit" ? (
                            <ArrowDownRight className="h-4 w-4" />
                          ) : tx.type === "withdrawal" ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <TrendingUp className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold capitalize text-foreground">{tx.type}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(tx.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "hidden sm:inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                            tx.status === "approved"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : tx.status === "pending"
                                ? "bg-amber-500/15 text-amber-500"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {tx.status}
                        </span>
                        <span
                          className={cn(
                            "text-sm font-bold tabular-nums",
                            tx.type === "deposit" || tx.type === "profit" ? "text-emerald-500" : "text-foreground"
                          )}
                        >
                          {tx.type === "deposit" || tx.type === "profit" ? "+" : "-"}
                          {formatMoney(Number(tx.amount || 0))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-sm text-muted-foreground py-6">No transactions yet</p>
              )}
            </div>
          </div>

          {/* RIGHT 4-COLUMN PROFILE & SESSION PANEL (Desktop Reference 1) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bento-card p-6 space-y-6">
              {/* Centered User Profile Block */}
              <div className="flex flex-col items-center text-center space-y-2.5">
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#00153a] via-[#024830] to-[#027801] text-2xl font-bold text-white shadow-lg">
                  {initials}
                  <span className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-card bg-emerald-400 pulse-live-dot" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{userName}</h3>
                  <p className="text-xs text-muted-foreground">{userEmail}</p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                    kycApproved
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-amber-500/15 text-amber-500"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {kycApproved ? "Verified Investor" : "Verification Pending"}
                </span>
              </div>

              {/* Interactive Weekly Market Sessions Strip */}
              <div className="space-y-3 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground">Market Desk</span>
                  <span className="text-[11px] font-mono text-emerald-500">Live Week</span>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEK_DAYS.map((day, idx) => {
                    const isSelected = selectedDayIdx === idx
                    return (
                      <button
                        key={day.short}
                        type="button"
                        onClick={() => setSelectedDayIdx(idx)}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-xl py-2 text-xs font-semibold transition-all duration-200 active:scale-90",
                          isSelected
                            ? "bg-primary text-primary-foreground dark:bg-white dark:text-black shadow-md scale-105"
                            : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <span className="text-[10px] opacity-75">{day.short}</span>
                        <span className="text-xs font-bold mt-0.5">{idx + 1}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/30 p-3 text-xs transition-all duration-200">
                  <p className="font-semibold text-foreground">{WEEK_DAYS[selectedDayIdx].label}</p>
                  <p className="text-muted-foreground mt-0.5">{WEEK_DAYS[selectedDayIdx].session}</p>
                  <p className="text-emerald-500 font-medium mt-1">
                    Focus: {WEEK_DAYS[selectedDayIdx].focus}
                  </p>
                </div>
              </div>

              {/* Quick Desk Shortcuts */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Quick Desk</p>
                {[
                  { label: "Make Deposit", sub: "BTC, ETH, USDT, SOL, XRP", href: "/dashboard/deposits", icon: Wallet, color: "bg-emerald-500/15 text-emerald-500" },
                  { label: "Investment Plans", sub: "Daily structured yields", href: "/dashboard/investments", icon: PieChart, color: "bg-teal-500/15 text-teal-500" },
                  { label: "Copy Experts", sub: "Mirror verified desks", href: "/dashboard/copy-trading", icon: Users, color: "bg-amber-500/15 text-amber-500" },
                  { label: "Trading Signals", sub: "Real-time trade alerts", href: "/dashboard/signals", icon: Radio, color: "bg-sky-500/15 text-sky-400" },
                  { label: "Mining & Staking", sub: "Compute & APY pools", href: "/dashboard/mining", icon: Cpu, color: "bg-purple-500/15 text-purple-400" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-3 transition-all duration-200 hover:bg-muted/60 hover:border-primary/30 active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", item.color)}>
                        <item.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.label}</p>
                        <p className="text-[11px] text-muted-foreground">{item.sub}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
                  </Link>
                ))}
              </div>

              <Button
                asChild
                className="w-full h-11 rounded-xl bg-[#eac15a] hover:bg-[#dfb244] text-[#171204] font-bold shadow-sm bento-press"
              >
                <Link href="/dashboard/trade">Open Trading Desk</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
