import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle } from "lucide-react"

export default async function AdminDepositsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: deposits } = await supabase
    .from("transactions")
    .select("*, users(full_name, email)")
    .eq("type", "deposit")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deposit Management</h1>
          <p className="mt-1 text-muted-foreground">Review and approve user deposits</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Deposits ({deposits?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {!deposits || deposits.length === 0 ? (
              <p className="text-center py-10 text-sm text-muted-foreground">No deposits found.</p>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="space-y-3 md:hidden">
                  {deposits.map((deposit) => (
                    <div
                      key={deposit.id}
                      className="rounded-2xl border border-border/70 bg-muted/20 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-foreground truncate">{deposit.users?.full_name || "User"}</p>
                          <p className="text-xs text-muted-foreground break-all">{deposit.users?.email}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            deposit.status === "approved"
                              ? "bg-accent/15 text-accent"
                              : deposit.status === "rejected"
                                ? "bg-destructive/15 text-destructive"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {deposit.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-background/60 p-2.5 text-xs">
                        <div>
                          <p className="text-muted-foreground">Amount</p>
                          <p className="font-bold text-foreground mt-0.5">${deposit.amount}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Asset</p>
                          <p className="font-medium text-foreground mt-0.5">{deposit.crypto_type || "N/A"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground">Date</p>
                          <p className="text-foreground mt-0.5">{new Date(deposit.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {deposit.status === "pending" && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1 text-accent">
                            <CheckCircle2 className="mr-1.5 h-4 w-4" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 text-destructive">
                            <XCircle className="mr-1.5 h-4 w-4" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="border-b border-border text-left text-sm text-muted-foreground">
                        <th className="pb-3 px-3 font-medium">User</th>
                        <th className="pb-3 px-3 font-medium">Amount</th>
                        <th className="pb-3 px-3 font-medium">Crypto</th>
                        <th className="pb-3 px-3 font-medium">Status</th>
                        <th className="pb-3 px-3 font-medium">Date</th>
                        <th className="pb-3 px-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deposits.map((deposit) => (
                        <tr key={deposit.id} className="border-b border-border text-sm">
                          <td className="py-4 px-3">
                            <p className="font-medium text-foreground">{deposit.users?.full_name}</p>
                            <p className="text-xs text-muted-foreground">{deposit.users?.email}</p>
                          </td>
                          <td className="py-4 px-3 font-medium text-foreground whitespace-nowrap">${deposit.amount}</td>
                          <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">{deposit.crypto_type || "N/A"}</td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                deposit.status === "approved"
                                  ? "bg-accent/10 text-accent"
                                  : deposit.status === "rejected"
                                    ? "bg-destructive/10 text-destructive"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {deposit.status}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">
                            {new Date(deposit.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            {deposit.status === "pending" && (
                              <div className="flex gap-2">
                                <Button size="sm" variant="ghost" className="h-8 px-2 text-accent">
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8 px-2 text-destructive">
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
