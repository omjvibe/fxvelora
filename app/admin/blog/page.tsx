import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { BlogManager, type BlogPost } from "@/components/admin/blog-manager"

export default async function AdminBlogPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/admin/login")

  const { data: posts } = await supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <BlogManager initialPosts={(posts as BlogPost[]) || []} adminId={user.id} />
      </div>
    </div>
  )
}
