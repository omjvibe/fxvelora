import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { TradesManager, type AdminTradeItem, type SimpleUser } from "@/components/admin/trades-manager"

export default async function AdminTradesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: trades } = await supabase
    .from("trades")
    .select("*, users(full_name, email)")
    .order("created_at", { ascending: false })

  const { data: users } = await supabase
    .from("users")
    .select("id, full_name, email, balance_profit, completed_trades")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <TradesManager
          initialTrades={(trades as AdminTradeItem[]) || []}
          users={(users as SimpleUser[]) || []}
          adminId={user.id}
        />
      </div>
    </div>
  )
}
