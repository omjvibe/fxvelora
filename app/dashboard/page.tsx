import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardBentoClient } from "@/components/user/dashboard-bento-client"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: userData } = await supabase.from("users").select("*").eq("id", user.id).single()

  const { data: investments } = await supabase
    .from("investments")
    .select("*, investment_plans(*)")
    .eq("user_id", user.id)
    .eq("status", "active")

  const { data: recentTransactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(6)

  const { data: deposits } = await supabase
    .from("transactions")
    .select("id")
    .eq("user_id", user.id)
    .eq("type", "deposit")
    .limit(1)

  const { count: unreadNotifications } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_admin_notification", false)
    .eq("is_read", false)

  return (
    <DashboardBentoClient
      userName={userData?.full_name || user.user_metadata?.full_name || "Trader"}
      userEmail={userData?.email || user.email || ""}
      balanceDeposit={Number(userData?.balance_deposit || 0)}
      balanceProfit={Number(userData?.balance_profit || 0)}
      balanceBonus={Number(userData?.balance_bonus || 0)}
      activeInvestmentsCount={investments?.length || 0}
      completedTrades={Number(userData?.completed_trades || 0)}
      requiredTrades={Number(userData?.required_trades || 2)}
      kycStatus={userData?.kyc_status || "pending"}
      canTrade={userData?.can_trade !== false}
      canWithdraw={userData?.can_withdraw !== false}
      hasDeposited={Boolean(deposits && deposits.length > 0)}
      unreadNotifications={unreadNotifications || 0}
      investments={investments || []}
      recentTransactions={recentTransactions || []}
    />
  )
}
