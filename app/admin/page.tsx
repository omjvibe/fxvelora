import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Users, TrendingUp, ArrowDownToLine, ArrowUpFromLine, DollarSign, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: adminUser } = await supabase.from("admin_users").select("*").eq("id", user.id).single()
  if (!adminUser) redirect("/")

  const { count: totalUsers } = await supabase.from("users").select("*", { count: "exact", head: true })
  const { count: activeUsers } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("account_status", "active")
  const { count: blockedUsers } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("account_status", "blocked")

  const { count: activeInvestments } = await supabase
    .from("investments")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")

  const { count: pendingDeposits } = await supabase
    .from("transactions")
    .select("*", { count: "exact", head: true })
    .eq("type", "deposit")
    .eq("status", "pending")

  const { count: pendingWithdrawals } = await supabase
    .from("transactions")
    .select("*", { count: "exact", head: true })
    .eq("type", "withdrawal")
    .eq("status", "pending")

  const { data: totalDepositsData } = await supabase
    .from("transactions")
    .select("amount")
    .eq("type", "deposit")
    .eq("status", "approved")

  const totalDeposits = totalDepositsData?.reduce((sum, t) => sum + Number(t.amount), 0) || 0

  const { data: recentUsers } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: pendingDepositsData } = await supabase
    .from("transactions")
    .select("*, users(full_name, email)")
    .eq("type", "deposit")
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">FXVelora Control Center</h1>
            <p className="mt-1 text-sm text-muted-foreground">Welcome back, {adminUser.full_name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild className="rounded-full px-5 bento-press">
              <Link href="/admin/deposits">Review Deposits</Link>
            </Button>
            <Button variant="outline" asChild className="rounded-full px-5 bento-press">
              <Link href="/admin/users">Manage Users</Link>
            </Button>
          </div>
        </div>

        {/* Obsidian Total Deposits Hero Card */}
        <div className="bento-obsidian rounded-[26px] p-6 md:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-mono text-emerald-300 mb-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-live-dot" />
              Platform Liquidity &middot; Approved Deposits
            </div>
            <p className="text-4xl md:text-5xl font-extrabold tracking-tight tabular-nums">
              ${totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-white/60">Cumulative verified client deposits across fxvelora.com</p>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/25 shrink-0">
            <DollarSign className="h-8 w-8" />
          </div>
        </div>

        {/* Vibrant Bento KPI Tiles */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/users" className="bento-tile-mint rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold opacity-80">Total Users</span>
              <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">
                {activeUsers || 0} active
              </span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <div>
                <p className="text-3xl font-extrabold tabular-nums">{totalUsers || 0}</p>
                <p className="text-[11px] opacity-75">{blockedUsers || 0} blocked</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#071316] text-white">
                <Users className="h-4 w-4" />
              </div>
            </div>
          </Link>

          <Link href="/admin/investments" className="bento-tile-emerald rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold opacity-80">Active Investments</span>
              <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">Live</span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <div>
                <p className="text-3xl font-extrabold tabular-nums">{activeInvestments || 0}</p>
                <p className="text-[11px] opacity-75">Running plans</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#06160b] text-white">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
          </Link>

          <Link href="/admin/deposits" className="bento-tile-amber rounded-2xl p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold opacity-80">Pending Deposits</span>
              <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[10px] font-bold">Queue</span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <div>
                <p className="text-3xl font-extrabold tabular-nums">{pendingDeposits || 0}</p>
                <p className="text-[11px] opacity-75">Awaiting approval</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#171204] text-white">
                <ArrowDownToLine className="h-4 w-4" />
              </div>
            </div>
          </Link>

          <Link href="/admin/withdrawals" className="bento-card p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Pending Withdrawals</span>
              <span className="rounded-full bg-rose-500/15 text-rose-500 px-2.5 py-0.5 text-[10px] font-bold">Action</span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <div>
                <p className="text-3xl font-extrabold text-foreground tabular-nums">{pendingWithdrawals || 0}</p>
                <p className="text-[11px] text-muted-foreground">Awaiting review</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                <ArrowUpFromLine className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Users */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Recent Users</h2>
              <Link href="/admin/users" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {recentUsers && recentUsers.length > 0 ? (
              <div className="space-y-3">
                {recentUsers.map((u) => (
                  <Link
                    key={u.id}
                    href={`/admin/users/${u.id}`}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-3.5 transition-colors hover:bg-muted/60"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{u.full_name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-500">
                        {u.account_status}
                      </span>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {new Date(u.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground py-6">No users yet</p>
            )}
          </div>

          {/* Pending Deposits */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Pending Deposits</h2>
              <Link href="/admin/deposits" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                <span>Approve queue</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {pendingDepositsData && pendingDepositsData.length > 0 ? (
              <div className="space-y-3">
                {pendingDepositsData.map((deposit) => (
                  <Link
                    key={deposit.id}
                    href="/admin/deposits"
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-3.5 transition-colors hover:bg-muted/60"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{deposit.users?.full_name}</p>
                      <p className="text-xs text-muted-foreground">{deposit.crypto_type || "Crypto"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground tabular-nums">${deposit.amount}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(deposit.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground py-6">No pending deposits</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
