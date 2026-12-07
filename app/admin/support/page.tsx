import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SupportTicketsClient, type SupportTicket } from "@/components/admin/support-tickets-client"

export default async function AdminSupportPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("*, users(full_name, email)")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Support Tickets</h1>
          <p className="mt-1 text-muted-foreground">Manage and respond to FXVelora customer support requests</p>
        </div>

        <SupportTicketsClient
          initialTickets={(tickets as SupportTicket[]) || []}
          adminId={user.id}
        />
      </div>
    </div>
  )
}
