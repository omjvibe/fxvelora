import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { NotificationsList, type NotificationItem } from "@/components/user/notifications-list"

export default async function NotificationsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_admin_notification", false)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <NotificationsList
        initialNotifications={(notifications as NotificationItem[]) || []}
        userId={user.id}
      />
    </div>
  )
}
