"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export interface SupportTicket {
  id: string
  user_id: string
  subject: string
  message: string
  status: "open" | "in_progress" | "closed"
  priority: "low" | "normal" | "high" | "urgent"
  admin_response: string | null
  created_at: string
  users?: {
    full_name?: string
    email?: string
  } | null
}

export function SupportTicketsClient({
  initialTickets,
  adminId,
}: {
  initialTickets: SupportTicket[]
  adminId: string
}) {
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [status, setStatus] = useState<"open" | "in_progress" | "closed">("open")
  const [responseText, setResponseText] = useState("")
  const [saving, setSaving] = useState(false)

  const openTicketDialog = (ticket: SupportTicket) => {
    setSelectedTicket(ticket)
    setStatus(ticket.status)
    setResponseText(ticket.admin_response || "")
  }

  const handleSaveTicket = async () => {
    if (!selectedTicket) return
    setSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("support_tickets")
        .update({
          status,
          admin_response: responseText.trim() || null,
          responded_by: adminId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedTicket.id)

      if (error) throw error

      if (responseText.trim()) {
        await supabase.from("notifications").insert({
          user_id: selectedTicket.user_id,
          type: "support",
          title: `Support Update: ${selectedTicket.subject}`,
          message: responseText.trim(),
          is_admin_notification: false,
        })
      }

      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? { ...t, status, admin_response: responseText.trim() || null }
            : t
        )
      )
      toast.success("Support ticket updated")
      setSelectedTicket(null)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update ticket")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Tickets ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {tickets.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No support tickets found.</p>
            ) : (
              tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-2xl border border-border/70 bg-muted/20 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground truncate">{ticket.users?.full_name || "User"}</p>
                      <p className="text-xs text-muted-foreground break-all">{ticket.users?.email}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        ticket.status === "open"
                          ? "bg-primary/15 text-primary"
                          : ticket.status === "in_progress"
                            ? "bg-accent/15 text-accent"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {ticket.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{ticket.subject}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="capitalize">Priority: {ticket.priority}</span>
                    <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                  </div>
                  <Button size="sm" variant="outline" className="w-full" onClick={() => openTicketDialog(ticket)}>
                    View &amp; Respond
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="pb-3 px-3 font-medium">User</th>
                  <th className="pb-3 px-3 font-medium">Subject</th>
                  <th className="pb-3 px-3 font-medium">Priority</th>
                  <th className="pb-3 px-3 font-medium">Status</th>
                  <th className="pb-3 px-3 font-medium">Created</th>
                  <th className="pb-3 px-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                      No support tickets found.
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket.id} className="border-b border-border text-sm">
                      <td className="py-4 px-3">
                        <p className="font-medium text-foreground">{ticket.users?.full_name || "User"}</p>
                        <p className="text-xs text-muted-foreground">{ticket.users?.email}</p>
                      </td>
                      <td className="py-4 px-3 text-foreground">{ticket.subject}</td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium capitalize ${
                            ticket.priority === "urgent"
                              ? "bg-destructive/10 text-destructive"
                              : ticket.priority === "high"
                                ? "bg-primary/10 text-primary"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium capitalize ${
                            ticket.status === "open"
                              ? "bg-primary/10 text-primary"
                              : ticket.status === "in_progress"
                                ? "bg-accent/10 text-accent"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {ticket.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-muted-foreground whitespace-nowrap">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <Button size="sm" variant="outline" onClick={() => openTicketDialog(ticket)}>
                          View
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedTicket?.subject}</DialogTitle>
            <DialogDescription>
              From {selectedTicket?.users?.full_name || "User"} ({selectedTicket?.users?.email})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground whitespace-pre-wrap">
              {selectedTicket?.message}
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v: "open" | "in_progress" | "closed") => setStatus(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Admin Response</Label>
              <Textarea
                rows={4}
                placeholder="Write a response to send to the user..."
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTicket(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveTicket} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
