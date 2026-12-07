import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"
import { TradingDesk, type TradeRecord } from "@/components/user/trading-desk"

export default async function TradePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: userData } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (!userData?.can_trade) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center space-y-4">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
            <h2 className="text-xl font-bold text-foreground">Trading Not Activated</h2>
            <p className="text-sm text-muted-foreground">
              Your account needs to be activated for trading. Please make a deposit or contact FXVelora support.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
              <Button asChild>
                <Link href="/dashboard/deposits">Make a Deposit</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/contact">Contact Support</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data: trades } = await supabase
    .from("trades")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  const totalBalance =
    (userData?.balance_deposit || 0) + (userData?.balance_profit || 0) + (userData?.balance_bonus || 0)

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <TradingDesk
        userId={user.id}
        initialBalanceDeposit={Number(userData?.balance_deposit || 0)}
        initialTotalBalance={totalBalance}
        initialTrades={(trades as TradeRecord[]) || []}
      />
    </div>
  )
}
