"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface PageToggle {
  key: string
  label: string
  description: string
}

const PAGE_TOGGLES: PageToggle[] = [
  { key: "investments_page_enabled", label: "Investments Page", description: "Show or hide the Investments page from the user dashboard." },
  { key: "future_markets_page_enabled", label: "Future Markets Page", description: "Show or hide the Future Markets & AI Portfolios page from the user dashboard." },
  { key: "trade_page_enabled", label: "Trade Page", description: "Show or hide the Trade page from the user dashboard." },
  { key: "portfolio_page_enabled", label: "Portfolio Page", description: "Show or hide the Portfolio page from the user dashboard." },
  { key: "copy_trading_page_enabled", label: "Copy Trading Page", description: "Show or hide the Copy Trading page from the user dashboard." },
  { key: "signals_page_enabled", label: "Signals Page", description: "Show or hide the Signals page from the user dashboard." },
  { key: "mining_page_enabled", label: "Mining Page", description: "Show or hide the Mining page from the user dashboard." },
  { key: "staking_page_enabled", label: "Staking Page", description: "Show or hide the Staking page from the user dashboard." },
  { key: "stocks_page_enabled", label: "Stocks Page", description: "Show or hide the Stocks page from the user dashboard." },
  { key: "server_rental_page_enabled", label: "Server Rentals Page", description: "Show or hide the Server Rentals page from the user dashboard." },
]

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    siteName: "FXVelora",
    maintenanceMode: false,
    minDeposit: 100,
    maxWithdrawal: 10000,
    referralBonus: 5,
    defaultTrades: 2,
  })
  const [savingSettings, setSavingSettings] = useState(false)

  // Data-driven page visibility state
  const [pageStates, setPageStates] = useState<Record<string, boolean>>({})
  const [pageSaving, setPageSaving] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const fetchSettings = async () => {
      const defaults: Record<string, boolean> = {}
      for (const t of PAGE_TOGGLES) defaults[t.key] = true

      try {
        const supabase = createClient()
        const allKeys = [
          ...PAGE_TOGGLES.map((t) => t.key),
          "site_name",
          "maintenance_mode",
          "min_deposit",
          "max_withdrawal",
          "referral_bonus",
          "default_trades",
        ]
        const { data } = await supabase
          .from("site_settings")
          .select("key, value")
          .in("key", allKeys)

        if (data) {
          const map = new Map(data.map((row) => [row.key, row.value]))
          for (const toggle of PAGE_TOGGLES) {
            const val = map.get(toggle.key)
            defaults[toggle.key] = val !== undefined ? val === "true" : true
          }
          setSettings((prev) => ({
            siteName: map.get("site_name") || prev.siteName,
            maintenanceMode: map.get("maintenance_mode") === "true",
            minDeposit: Number(map.get("min_deposit")) || prev.minDeposit,
            maxWithdrawal: Number(map.get("max_withdrawal")) || prev.maxWithdrawal,
            referralBonus: Number(map.get("referral_bonus")) || prev.referralBonus,
            defaultTrades: Number(map.get("default_trades")) || prev.defaultTrades,
          }))
        }
        setPageStates(defaults)
      } catch {
        setPageStates(defaults)
      }
    }
    fetchSettings()
  }, [])

  const handlePageToggle = async (key: string, checked: boolean) => {
    setPageSaving((prev) => ({ ...prev, [key]: true }))
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key, value: checked ? "true" : "false", updated_at: new Date().toISOString() })
      if (error) throw error
      setPageStates((prev) => ({ ...prev, [key]: checked }))
      toast.success("Page visibility updated")
    } catch (err) {
      console.error(`Failed to update ${key}:`, err)
      toast.error("Failed to update page visibility")
    } finally {
      setPageSaving((prev) => ({ ...prev, [key]: false }))
    }
  }

  const handleSave = async () => {
    setSavingSettings(true)
    try {
      const supabase = createClient()
      const now = new Date().toISOString()
      const rows = [
        { key: "site_name", value: settings.siteName, updated_at: now },
        { key: "maintenance_mode", value: settings.maintenanceMode ? "true" : "false", updated_at: now },
        { key: "min_deposit", value: String(settings.minDeposit || 100), updated_at: now },
        { key: "max_withdrawal", value: String(settings.maxWithdrawal || 10000), updated_at: now },
        { key: "referral_bonus", value: String(settings.referralBonus || 5), updated_at: now },
        { key: "default_trades", value: String(settings.defaultTrades || 2), updated_at: now },
      ]

      const { error } = await supabase.from("site_settings").upsert(rows)
      if (error) throw error
      toast.success("Platform settings saved successfully")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings")
    } finally {
      setSavingSettings(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">System Settings</h1>
          <p className="mt-1 text-muted-foreground">Configure global FXVelora platform settings</p>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="flex-wrap h-auto gap-1 w-full sm:w-auto justify-start">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="pages">Page Visibility</TabsTrigger>
            <TabsTrigger value="trading">Trading</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="referral">Referral</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Site Name</Label>
                  <Input
                    value={settings.siteName}
                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Maintenance Mode</p>
                    <p className="text-sm text-muted-foreground">Temporarily disable platform access</p>
                  </div>
                  <Switch
                    checked={settings.maintenanceMode}
                    onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })}
                  />
                </div>
                <Button onClick={handleSave} disabled={savingSettings}>
                  {savingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Page Visibility</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {PAGE_TOGGLES.map((toggle, index) => (
                  <div
                    key={toggle.key}
                    className={`flex items-center justify-between py-4 ${index < PAGE_TOGGLES.length - 1 ? "border-b border-border/50" : ""}`}
                  >
                    <div>
                      <p className="font-medium text-foreground">{toggle.label}</p>
                      <p className="text-sm text-muted-foreground">{toggle.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium ${pageStates[toggle.key] ? "text-green-500" : "text-destructive"}`}>
                        {pageStates[toggle.key] ? "Visible" : "Hidden"}
                      </span>
                      <Switch
                        checked={pageStates[toggle.key] || false}
                        onCheckedChange={(checked) => handlePageToggle(toggle.key, checked)}
                        disabled={pageSaving[toggle.key]}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trading" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Trading Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Default Required Trades</Label>
                  <Input
                    type="number"
                    value={settings.defaultTrades}
                    onChange={(e) => setSettings({ ...settings, defaultTrades: Number.parseInt(e.target.value, 10) || 0 })}
                  />
                  <p className="text-sm text-muted-foreground">Number of trades required before users can withdraw</p>
                </div>
                <Button onClick={handleSave} disabled={savingSettings}>
                  {savingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Minimum Deposit ($)</Label>
                    <Input
                      type="number"
                      value={settings.minDeposit}
                      onChange={(e) => setSettings({ ...settings, minDeposit: Number.parseInt(e.target.value, 10) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Maximum Withdrawal ($)</Label>
                    <Input
                      type="number"
                      value={settings.maxWithdrawal}
                      onChange={(e) => setSettings({ ...settings, maxWithdrawal: Number.parseInt(e.target.value, 10) || 0 })}
                    />
                  </div>
                </div>
                <Button onClick={handleSave} disabled={savingSettings}>
                  {savingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="referral" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Referral Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Referral Bonus (%)</Label>
                  <Input
                    type="number"
                    value={settings.referralBonus}
                    onChange={(e) => setSettings({ ...settings, referralBonus: Number.parseInt(e.target.value, 10) || 0 })}
                  />
                  <p className="text-sm text-muted-foreground">Percentage bonus awarded for successful referrals</p>
                </div>
                <Button onClick={handleSave} disabled={savingSettings}>
                  {savingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
