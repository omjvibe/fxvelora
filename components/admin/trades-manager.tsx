"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Plus, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export interface AdminTradeItem {
  id: string
  user_id: string
  symbol: string
  trade_type: "buy" | "sell"
  amount: number
  leverage: number
  entry_price: number
  exit_price: number | null
  profit_loss: number
  status: "open" | "closed" | "pending"
  created_at: string
  users?: {
    full_name?: string
    email?: string
  } | null
}

export interface SimpleUser {
  id: string
  full_name: string
  email: string
  balance_profit: number | null
  completed_trades: number | null
}

export function TradesManager({
  initialTrades,
  users,
  adminId,
}: {
  initialTrades: AdminTradeItem[]
  users: SimpleUser[]
  adminId: string
}) {
  const [trades, setTrades] = useState<AdminTradeItem[]>(initialTrades)
  const [isPlaceOpen, setIsPlaceOpen] = useState(false)
  const [settlingTrade, setSettlingTrade] = useState<AdminTradeItem | null>(null)
  const [saving, setSaving] = useState(false)

  // Place trade form
  const [userId, setUserId] = useState(users[0]?.id || "")
  const [symbol, setSymbol] = useState("BTC/USD")
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [amount, setAmount] = useState("500")
  const [leverage, setLeverage] = useState("10")
  const [entryPrice, setEntryPrice] = useState("88450")

  // Close/settle form
  const [exitPrice, setExitPrice] = useState("")
  const [profitLoss, setProfitLoss] = useState("")

  const handlePlaceTrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) {
      toast.error("Please select a user")
      return
    }
    setSaving(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("trades")
        .insert({
          user_id: userId,
          symbol: symbol.trim().toUpperCase(),
          trade_type: tradeType,
          amount: parseFloat(amount) || 0,
          leverage: parseInt(leverage, 10) || 1,
          entry_price: parseFloat(entryPrice) || 1,
          status: "open",
          placed_by_admin: adminId,
        })
        .select("*, users(full_name, email)")
        .single()

      if (error) throw error
      setTrades((prev) => [data as AdminTradeItem, ...prev])
      setIsPlaceOpen(false)
      toast.success("Trade placed for user")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to place trade")
    } finally {
      setSaving(false)
    }
  }

  const handleSettleTrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!settlingTrade) return
    setSaving(true)
    try {
      const supabase = createClient()
      const pnl = parseFloat(profitLoss) || 0
      const exit = parseFloat(exitPrice) || settlingTrade.entry_price

      const { data: updatedTrade, error } = await supabase
        .from("trades")
        .update({
          exit_price: exit,
          profit_loss: pnl,
          status: "closed",
          closed_at: new Date().toISOString(),
        })
        .eq("id", settlingTrade.id)
        .select("*, users(full_name, email)")
        .single()

      if (error) throw error

      // Update user's completed_trades and balance_profit (+ return principal + pnl to balance_deposit/profit)
      const { data: userRow } = await supabase
        .from("users")
        .select("balance_deposit, balance_profit, completed_trades")
        .eq("id", settlingTrade.user_id)
        .single()

      if (userRow) {
        const nextDeposit = Math.max(0, Number(userRow.balance_deposit || 0) + Number(settlingTrade.amount || 0))
        const nextProfit = Number(userRow.balance_profit || 0) + pnl
        const nextCompleted = Number(userRow.completed_trades || 0) + 1

        await supabase
          .from("users")
          .update({
            balance_deposit: nextDeposit,
            balance_profit: nextProfit,
            completed_trades: nextCompleted,
          })
          .eq("id", settlingTrade.user_id)
      }

      setTrades((prev) => prev.map((t) => (t.id === settlingTrade.id ? (updatedTrade as AdminTradeItem) : t)))
      setSettlingTrade(null)
      toast.success("Trade settled and user balance updated")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to settle trade")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Trade Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Monitor, place, and settle trades on behalf of FXVelora users</p>
        </div>
        <Button onClick={() => setIsPlaceOpen(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Place Trade
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Trades ({trades.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {trades.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No trades recorded yet.</p>
            ) : (
              trades.map((trade) => (
                <div key={trade.id} className="rounded-2xl border border-border/70 bg-muted/20 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{trade.users?.full_name || "Trader"}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {trade.symbol} &middot; {trade.trade_type.toUpperCase()} {trade.leverage}x
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        trade.status === "open"
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {trade.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-background/60 p-2.5 text-xs">
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-semibold text-foreground mt-0.5">${trade.amount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Entry</p>
                      <p className="font-medium text-foreground mt-0.5">${trade.entry_price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-muted-foreground">P/L</p>
                      <p className={`font-bold mt-0.5 ${trade.profit_loss >= 0 ? "text-accent" : "text-destructive"}`}>
                        {trade.profit_loss >= 0 ? "+" : ""}${trade.profit_loss}
                      </p>
                    </div>
                  </div>

                  {trade.status === "open" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setSettlingTrade(trade)
                        setExitPrice(String(trade.entry_price))
                        setProfitLoss("0")
                      }}
                    >
                      Close / Settle Trade
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="pb-3 px-3 font-medium">User</th>
                  <th className="pb-3 px-3 font-medium">Symbol</th>
                  <th className="pb-3 px-3 font-medium">Type</th>
                  <th className="pb-3 px-3 font-medium">Amount</th>
                  <th className="pb-3 px-3 font-medium">Entry</th>
                  <th className="pb-3 px-3 font-medium">Exit</th>
                  <th className="pb-3 px-3 font-medium">P/L</th>
                  <th className="pb-3 px-3 font-medium">Status</th>
                  <th className="pb-3 px-3 font-medium">Date</th>
                  <th className="pb-3 px-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-sm text-muted-foreground">
                      No trades recorded yet.
                    </td>
                  </tr>
                ) : (
                  trades.map((trade) => (
                    <tr key={trade.id} className="border-b border-border text-sm">
                      <td className="py-4 px-3 whitespace-nowrap">
                        <p className="font-medium text-foreground">{trade.users?.full_name || "Trader"}</p>
                      </td>
                      <td className="py-4 px-3 font-medium text-foreground whitespace-nowrap">{trade.symbol}</td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium uppercase ${
                            trade.trade_type === "buy"
                              ? "bg-accent/10 text-accent"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {trade.trade_type}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">${trade.amount}</td>
                      <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">${trade.entry_price}</td>
                      <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">{trade.exit_price ? `$${trade.exit_price}` : "-"}</td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <span className={`font-medium ${trade.profit_loss >= 0 ? "text-accent" : "text-destructive"}`}>
                          {trade.profit_loss >= 0 ? "+" : ""}${trade.profit_loss}
                        </span>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium capitalize ${
                            trade.status === "open"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {trade.status}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">{new Date(trade.created_at).toLocaleDateString()}</td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        {trade.status === "open" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSettlingTrade(trade)
                              setExitPrice(String(trade.entry_price))
                              setProfitLoss("0")
                            }}
                          >
                            Close / Settle
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Place Trade Dialog */}
      <Dialog open={isPlaceOpen} onOpenChange={setIsPlaceOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Place Trade for User</DialogTitle>
            <DialogDescription>Open a new market position in a client account.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePlaceTrade} className="space-y-4">
            <div className="space-y-2">
              <Label>User</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.full_name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Symbol</Label>
                <Input value={symbol} onChange={(e) => setSymbol(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={tradeType} onValueChange={(v: "buy" | "sell") => setTradeType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="buy">BUY</SelectItem>
                    <SelectItem value="sell">SELL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Amount ($)</Label>
                <Input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Leverage</Label>
                <Input type="number" value={leverage} onChange={(e) => setLeverage(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Entry Price ($)</Label>
                <Input type="number" step="0.0001" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPlaceOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Place Trade
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Close / Settle Trade Dialog */}
      <Dialog open={!!settlingTrade} onOpenChange={(open) => !open && setSettlingTrade(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close &amp; Settle Trade</DialogTitle>
            <DialogDescription>
              {settlingTrade?.symbol} ({settlingTrade?.trade_type.toUpperCase()}) for {settlingTrade?.users?.full_name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSettleTrade} className="space-y-4">
            <div className="space-y-2">
              <Label>Exit Price ($)</Label>
              <Input
                type="number"
                step="0.0001"
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Realized Profit / Loss ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={profitLoss}
                onChange={(e) => setProfitLoss(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSettlingTrade(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm Settlement
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
