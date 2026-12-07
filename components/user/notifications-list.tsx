"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bell, CheckCheck, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export interface NotificationItem {
  id: string
  user_id: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

export function NotificationsList({
  initialNotifications,
  userId,
}: {
  initialNotifications: NotificationItem[]
  userId: string
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [markingAll, setMarkingAll] = useState(false)

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return
    setMarkingAll(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false)

      if (error) throw error

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      toast.success("All notifications marked as read")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update notifications")
    } finally {
      setMarkingAll(false)
    }
  }

  const handleMarkOneRead = async (id: string, isRead: boolean) => {
    if (isRead) return
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id)
        .eq("user_id", userId)

      if (error) throw error
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)))
    } catch (err) {
      console.error("Failed to mark notification read:", err)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="mt-1 text-muted-foreground">
            Stay updated with your FXVelora account activity ({unreadCount} unread)
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleMarkAllRead}
          disabled={markingAll || unreadCount === 0}
        >
          {markingAll ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CheckCheck className="mr-2 h-4 w-4" />
          )}
          Mark All Read
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length > 0 ? (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleMarkOneRead(notification.id, notification.is_read)}
                  className={`flex gap-4 border-b border-border pb-4 last:border-0 last:pb-0 transition-colors ${
                    !notification.is_read ? "bg-muted/30 p-3 rounded-md cursor-pointer" : "p-1"
                  }`}
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center bg-primary/10 rounded">
                    <Bell className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{notification.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(notification.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-primary mt-1.5" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-6">No notifications yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
