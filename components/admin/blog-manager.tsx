"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  image_url: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function BlogManager({
  initialPosts,
  adminId,
}: {
  initialPosts: BlogPost[]
  adminId: string
}) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [isPublished, setIsPublished] = useState(true)

  const openCreateDialog = () => {
    setEditingPost(null)
    setTitle("")
    setSlug("")
    setExcerpt("")
    setContent("")
    setImageUrl("")
    setIsPublished(true)
    setIsDialogOpen(true)
  }

  const openEditDialog = (post: BlogPost) => {
    setEditingPost(post)
    setTitle(post.title)
    setSlug(post.slug)
    setExcerpt(post.excerpt || "")
    setContent(post.content)
    setImageUrl(post.image_url || "")
    setIsPublished(post.is_published)
    setIsDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required")
      return
    }

    setSaving(true)
    try {
      const supabase = createClient()
      const finalSlug = (slug.trim() || slugify(title)) || `post-${Date.now()}`
      const payload = {
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim() || null,
        content: content.trim(),
        image_url: imageUrl.trim() || null,
        author_id: adminId,
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      }

      if (editingPost) {
        const { data, error } = await supabase
          .from("blog_posts")
          .update(payload)
          .eq("id", editingPost.id)
          .select("*")
          .single()
        if (error) throw error
        setPosts((prev) => prev.map((p) => (p.id === editingPost.id ? (data as BlogPost) : p)))
        toast.success("Blog post updated")
      } else {
        const { data, error } = await supabase
          .from("blog_posts")
          .insert(payload)
          .select("*")
          .single()
        if (error) throw error
        setPosts((prev) => [data as BlogPost, ...prev])
        toast.success("Blog post created")
      }

      setIsDialogOpen(false)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save post")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("blog_posts").delete().eq("id", id)
      if (error) throw error
      setPosts((prev) => prev.filter((p) => p.id !== id))
      toast.success("Blog post deleted")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete post")
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Blog Management</h1>
          <p className="mt-1 text-muted-foreground">Create and manage FXVelora market insights and announcements</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Posts ({posts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">No blog posts yet</p>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{post.title}</p>
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded ${
                          post.is_published
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {post.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">/{post.slug}</p>
                    {post.excerpt && <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEditDialog(post)}>
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => handleDelete(post.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPost ? "Edit Post" : "New Blog Post"}</DialogTitle>
            <DialogDescription>Publish news and market research to the FXVelora platform.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="post-title">Title</Label>
                <Input
                  id="post-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (!editingPost) setSlug(slugify(e.target.value))
                  }}
                  placeholder="Q4 Global Forex & Crypto Outlook"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="post-slug">Slug</Label>
                <Input
                  id="post-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="q4-global-outlook"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="post-excerpt">Excerpt</Label>
              <Input
                id="post-excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary of the article..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="post-image">Image URL (Optional)</Label>
              <Input
                id="post-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://fxvelora.com/image/hero.jpg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="post-content">Content</Label>
              <Textarea
                id="post-content"
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full article content..."
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="post-published">Publish immediately</Label>
              <Switch id="post-published" checked={isPublished} onCheckedChange={setIsPublished} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingPost ? "Save Changes" : "Create Post"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
