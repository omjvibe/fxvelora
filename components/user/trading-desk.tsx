"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TradingViewWidget } from "@/components/tradingview-widget"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { TrendingUp, TrendingDown, Wallet, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react"

export interface TradeRecord {
  id: string
  symbol: string
  trade_type: "buy" | "sell"
  amount: number
  leverage: number
  entry_price: number
  exit_price: number | null
  profit_loss: number
  status: "open" | "closed" | "pending"
  created_at: string
}

const MARKET_INSTRUMENTS = [
  { symbol: "BTC/USD", tvSymbol: "BINANCE:BTCUSDT", refPrice: 88450.0, category: "Crypto" },
  { symbol: "ETH/USD", tvSymbol: "BINANCE:ETHUSDT", refPrice: 3280.0, category: "Crypto" },
  { symbol: "SOL/USD", tvSymbol: "BINANCE:SOLUSDT", refPrice: 185.5, category: "Crypto" },
  { symbol: "EUR/USD", tvSymbol: "FX:EURUSD", refPrice: 1.0875, category: "Forex" },
  { symbol: "GBP/USD", tvSymbol: "FX:GBPUSD", refPrice: 1.2634, category: "Forex" },
  { symbol: "USD/JPY", tvSymbol: "FX:USDJPY", refPrice: 149.82, category: "Forex" },
  { symbol: "XAU/USD", tvSymbol: "OANDA:XAUUSD", refPrice: 2645.0, category: "Commodities" },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", refPrice: 232.4, category: "Equities" },
]

export function TradingDesk({
  userId,
  initialBalanceDeposit,
  initialTotalBalance,
  initialTrades,
}: {
  userId: string
  initialBalanceDeposit: number
  initialTotalBalance: number
  initialTrades: TradeRecord[]
}) {
  const [selectedInstrument, setSelectedInstrument] = useState(MARKET_INSTRUMENTS[0])
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [amount, setAmount] = useState("")
  const [leverage, setLeverage] = useState("10")
  const [balanceDeposit, setBalanceDeposit] = useState(initialBalanceDeposit)
  const [totalBalance, setTotalBalance] = useState(initialTotalBalance)
  const [trades, setTrades] = useState<TradeRecord[]>(initialTrades)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openTrades = trades.filter((t) => t.status === "open" || t.status === "pending")
  const closedTrades = trades.filter((t) => t.status === "closed")

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    const tradeAmount = parseFloat(amount)
    const lev = parseInt(leverage, 10) || 1

    if (!tradeAmount || tradeAmount < 10) {
      toast.error("Minimum trade size is $10.00")
      return
    }

    if (tradeAmount > balanceDeposit && tradeAmount > totalBalance) {
      toast.error("Insufficient available balance to open this position.")
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()

      const { data: insertedTrade, error: tradeError } = await supabase
        .from("trades")
        .insert({
          user_id: userId,
          symbol: selectedInstrument.symbol,
          trade_type: tradeType,
          amount: tradeAmount,
          leverage: lev,
          entry_price: selectedInstrument.refPrice,
          status: "open",
        })
        .select("*")
        .single()

      if (tradeError) throw tradeError

      const newDeposit = Math.max(0, balanceDeposit - tradeAmount)
      const { error: balanceError } = await supabase
        .from("users")
        .update({ balance_deposit: newDeposit })
        .eq("id", userId)

      if (balanceError) throw balanceError

      setBalanceDeposit(newDeposit)
      setTotalBalance((prev) => Math.max(0, prev - tradeAmount))
      setTrades((prev) => [insertedTrade as TradeRecord, ...prev])
      setAmount("")
      toast.success(`${tradeType.toUpperCase()} order placed on ${selectedInstrument.symbol}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to execute trade")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trading Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Execute live market orders and monitor your positions</p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
          <Wallet className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Available Balance</p>
            <p className="text-base font-bold text-foreground">
              ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* TradingView Chart */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Market Chart &middot; {selectedInstrument.symbol}</CardTitle>
            <CardDescription>{selectedInstrument.category} live chart feed</CardDescription>
          </div>
          <div className="w-full sm:w-56">
            <Select
              value={selectedInstrument.symbol}
              onValueChange={(sym) => {
                const found = MARKET_INSTRUMENTS.find((m) => m.symbol === sym)
                if (found) setSelectedInstrument(found)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select instrument" />
              </SelectTrigger>
              <SelectContent>
                {MARKET_INSTRUMENTS.map((inst) => (
                  <SelectItem key={inst.symbol} value={inst.symbol}>
                    {inst.symbol} ({inst.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-hidden">
          <div className="h-[460px] w-full">
            <TradingViewWidget symbol={selectedInstrument.tvSymbol} height="460px" />
          </div>
        </CardContent>
      </Card>

      {/* Trading Interface */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Order Ticket */}
        <Card>
          <CardHeader>
            <CardTitle>Place Trade</CardTitle>
            <CardDescription>Instant order execution on {selectedInstrument.symbol}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={tradeType === "buy" ? "default" : "outline"}
                  className={tradeType === "buy" ? "bg-[#027801] hover:bg-[#025e01] text-white" : ""}
                  onClick={() => setTradeType("buy")}
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  BUY / LONG
                </Button>
                <Button
                  type="button"
                  variant={tradeType === "sell" ? "destructive" : "outline"}
                  onClick={() => setTradeType("sell")}
                >
                  <TrendingDown className="mr-2 h-4 w-4" />
                  SELL / SHORT
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trade-symbol">Instrument</Label>
                <Select
                  value={selectedInstrument.symbol}
                  onValueChange={(sym) => {
                    const found = MARKET_INSTRUMENTS.find((m) => m.symbol === sym)
                    if (found) setSelectedInstrument(found)
                  }}
                >
                  <SelectTrigger id="trade-symbol">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MARKET_INSTRUMENTS.map((inst) => (
                      <SelectItem key={inst.symbol} value={inst.symbol}>
                        {inst.symbol} &middot; ${inst.refPrice.toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trade-amount">Margin Amount (USD)</Label>
                <Input
                  id="trade-amount"
                  type="number"
                  min="10"
                  step="0.01"
                  placeholder="100.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">Min order: $10.00</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trade-leverage">Leverage</Label>
                <Select value={leverage} onValueChange={setLeverage}>
                  <SelectTrigger id="trade-leverage">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["1", "5", "10", "25", "50", "100"].map((lev) => (
                      <SelectItem key={lev} value={lev}>
                        {lev}x Leverage
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-md border border-border bg-muted/40 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference Entry</span>
                  <span className="font-mono font-medium">${selectedInstrument.refPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Position Exposure</span>
                  <span className="font-mono font-medium">
                    ${((parseFloat(amount) || 0) * (parseInt(leverage, 10) || 1)).toLocaleString()}
                  </span>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Executing Order...
                  </>
                ) : (
                  `Execute ${tradeType.toUpperCase()} Order`
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Open & Recent Positions */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Open Positions ({openTrades.length})</CardTitle>
              <CardDescription>Active market trades currently monitored by your desk</CardDescription>
            </CardHeader>
            <CardContent>
              {openTrades.length > 0 ? (
                <div className="space-y-3">
                  {openTrades.map((trade) => (
                    <div
                      key={trade.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded ${
                            trade.trade_type === "buy" ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {trade.trade_type === "buy" ? (
                            <ArrowUpRight className="h-5 w-5" />
                          ) : (
                            <ArrowDownRight className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {trade.symbol}{" "}
                            <span className="text-xs uppercase font-mono text-muted-foreground">
                              {trade.trade_type} &middot; {trade.leverage}x
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Entry ${Number(trade.entry_price).toLocaleString()} &middot;{" "}
                            {new Date(trade.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">${Number(trade.amount).toFixed(2)}</p>
                        <p
                          className={`text-xs font-medium ${
                            Number(trade.profit_loss) >= 0 ? "text-emerald-500" : "text-destructive"
                          }`}
                        >
                          {Number(trade.profit_loss) >= 0 ? "+" : ""}${Number(trade.profit_loss || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground py-6 text-center">No open positions</p>
              )}
            </CardContent>
          </Card>

          {closedTrades.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Closed Trades ({closedTrades.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {closedTrades.slice(0, 10).map((trade) => (
                    <div
                      key={trade.id}
                      className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0 text-sm"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {trade.symbol} ({trade.trade_type.toUpperCase()} {trade.leverage}x)
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(trade.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${Number(trade.amount).toFixed(2)}</p>
                        <p
                          className={`text-xs font-semibold ${
                            Number(trade.profit_loss) >= 0 ? "text-emerald-500" : "text-destructive"
                          }`}
                        >
                          {Number(trade.profit_loss) >= 0 ? "+" : ""}${Number(trade.profit_loss || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
