import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MailCenter } from "@/components/admin/mail-center"
import type { EmailTemplateRecord, EmailThreadRecord } from "@/lib/mail"

export default async function AdminMailPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle()

  if (!adminUser) redirect("/")

  const [{ data: threads }, { data: templates }, { data: users }] = await Promise.all([
    supabase
      .from("email_threads")
      .select("*")
      .order("last_message_at", { ascending: false })
      .limit(100),
    supabase
      .from("email_templates")
      .select("*")
      .order("is_system", { ascending: false })
      .order("updated_at", { ascending: false }),
    supabase
      .from("users")
      .select("id, full_name, email")
      .order("created_at", { ascending: false })
      .limit(200),
  ])

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-[1440px]">
        <MailCenter
          initialThreads={(threads as EmailThreadRecord[]) || []}
          initialTemplates={(templates as EmailTemplateRecord[]) || []}
          usersDirectory={users || []}
        />
      </div>
    </div>
  )
}
