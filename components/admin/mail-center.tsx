"use client"

import { useState, useMemo } from "react"
import {
  Inbox,
  Send,
  FileText,
  Star,
  Archive,
  Trash2,
  Plus,
  RefreshCw,
  Search,
  Reply,
  ReplyAll,
  Forward,
  Paperclip,
  ArrowLeft,
  Loader2,
  Palette,
  Eye,
  Code2,
  Sparkles,
  Download,
  UserCheck,
  Monitor,
  Smartphone,
  CheckCircle2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  compileBrandedEmailHtml,
  SENDER_IDENTITIES,
  stripHtml,
  type EmailDesignConfig,
  type EmailMessageRecord,
  type EmailTemplateRecord,
  type EmailThreadRecord,
} from "@/lib/mail"

interface UserDirectoryItem {
  id: string
  full_name: string | null
  email: string
}

interface OutboundAttachment {
  filename: string
  contentType: string
  size: number
  contentBase64?: string
  storagePath?: string
}

type FolderFilter = "inbox" | "starred" | "sent" | "drafts" | "archive" | "trash" | "designer"

const DEFAULT_DESIGN: EmailDesignConfig = {
  badge: "FXVELORA UPDATE",
  headline: "Important Portfolio Notice",
  body: "Hello,\n\nWe are writing to share an update regarding your FXVelora account. Please review the details below or reach out to our desk if you have any questions.",
  highlightLabel: "Priority Support",
  highlightValue: "support@fxvelora.com · +1 (425) 560-3050",
  ctaLabel: "Open Client Dashboard",
  ctaUrl: "https://fxvelora.com/dashboard",
  accentColor: "#027801",
}

export function MailCenter({
  initialThreads,
  initialTemplates,
  usersDirectory,
}: {
  initialThreads: EmailThreadRecord[]
  initialTemplates: EmailTemplateRecord[]
  usersDirectory: UserDirectoryItem[]
}) {
  const [threads, setThreads] = useState<EmailThreadRecord[]>(initialThreads)
  const [templates, setTemplates] = useState<EmailTemplateRecord[]>(initialTemplates)
  const [activeFolder, setActiveFolder] = useState<FolderFilter>("inbox")
  const [searchQuery, setSearchQuery] = useState("")
  const [unreadOnly, setUnreadOnly] = useState(false)

  // Selected thread & messages
  const [selectedThread, setSelectedThread] = useState<EmailThreadRecord | null>(null)
  const [messages, setMessages] = useState<EmailMessageRecord[]>([])
  const [loadingThread, setLoadingThread] = useState(false)
  const [syncing, setSyncing] = useState(false)

  // Composer Modal state
  const [composeOpen, setComposeOpen] = useState(false)
  const [composeMode, setComposeMode] = useState<"compose" | "reply" | "forward">("compose")
  const [composeEditorTab, setComposeEditorTab] = useState<"branded" | "html" | "plain">("branded")
  const [fromEmail, setFromEmail] = useState(SENDER_IDENTITIES[0].email)
  const [toInput, setToInput] = useState("")
  const [ccInput, setCcInput] = useState("")
  const [bccInput, setBccInput] = useState("")
  const [showCcBcc, setShowCcBcc] = useState(false)
  const [subject, setSubject] = useState("")
  const [plainBody, setPlainBody] = useState("")
  const [rawHtml, setRawHtml] = useState("")
  const [composeDesign, setComposeDesign] = useState<EmailDesignConfig>(DEFAULT_DESIGN)
  const [inReplyTo, setInReplyTo] = useState<string | null>(null)
  const [references, setReferences] = useState<string | null>(null)
  const [replyThreadId, setReplyThreadId] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<OutboundAttachment[]>([])
  const [sending, setSending] = useState(false)
  const [userSearchOpen, setUserSearchOpen] = useState(false)

  // Template Designer Studio state
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null)
  const [tplName, setTplName] = useState("New FXVelora Template")
  const [tplCategory, setTplCategory] = useState("custom")
  const [tplSubject, setTplSubject] = useState("Update from FXVelora")
  const [tplDesign, setTplDesign] = useState<EmailDesignConfig>(DEFAULT_DESIGN)
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop")
  const [savingTemplate, setSavingTemplate] = useState(false)

  const unreadCount = useMemo(
    () => threads.filter((t) => t.folder === "inbox" && t.is_unread).length,
    [threads]
  )

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (activeFolder === "starred") {
        if (!t.is_starred || t.folder === "trash") return false
      } else if (activeFolder !== "designer") {
        if (t.folder !== activeFolder) return false
      }

      if (unreadOnly && !t.is_unread) return false

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          (t.subject || "").toLowerCase().includes(q) ||
          (t.participant_email || "").toLowerCase().includes(q) ||
          (t.participant_name || "").toLowerCase().includes(q) ||
          (t.snippet || "").toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [threads, activeFolder, unreadOnly, searchQuery])

  const openThread = async (thread: EmailThreadRecord) => {
    setSelectedThread(thread)
    setLoadingThread(true)
    try {
      const res = await fetch(`/api/admin/mail/threads/${thread.id}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load messages")
      setSelectedThread(data.thread)
      setMessages(data.messages || [])
      setThreads((prev) =>
        prev.map((t) => (t.id === thread.id ? { ...t, is_unread: false } : t))
      )
    } catch (err: any) {
      toast.error(err.message || "Failed to open email")
    } finally {
      setLoadingThread(false)
    }
  }

  const handleSyncInbox = async () => {
    setSyncing(true)
    try {
      const res = await fetch("/api/admin/mail/sync", { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Sync failed")

      if (data.imported > 0) {
        toast.success(`Synced ${data.imported} new inbound email(s)`)
        window.location.reload()
      } else {
        toast.info(`Scanned ${data.scanned} inbound email(s) — inbox is up to date`)
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to sync Resend inbox")
    } finally {
      setSyncing(false)
    }
  }

  const updateThread = async (threadId: string, patch: Partial<EmailThreadRecord>) => {
    try {
      const res = await fetch(`/api/admin/mail/threads/${threadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setThreads((prev) => prev.map((t) => (t.id === threadId ? data.thread : t)))
      if (selectedThread?.id === threadId) {
        setSelectedThread(data.thread)
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update conversation")
    }
  }

  const deleteThreadForever = async (threadId: string) => {
    try {
      const res = await fetch(`/api/admin/mail/threads/${threadId}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Delete failed")
      setThreads((prev) => prev.filter((t) => t.id !== threadId))
      if (selectedThread?.id === threadId) {
        setSelectedThread(null)
        setMessages([])
      }
      toast.success("Conversation permanently deleted")
    } catch (err: any) {
      toast.error(err.message || "Failed to delete conversation")
    }
  }

  const startCompose = () => {
    setComposeMode("compose")
    setComposeEditorTab("branded")
    setReplyThreadId(null)
    setInReplyTo(null)
    setReferences(null)
    setToInput("")
    setCcInput("")
    setBccInput("")
    setShowCcBcc(false)
    setSubject("")
    setPlainBody("")
    setComposeDesign(DEFAULT_DESIGN)
    setRawHtml(compileBrandedEmailHtml(DEFAULT_DESIGN))
    setAttachments([])
    setComposeOpen(true)
  }

  const startReply = (all: boolean) => {
    if (!selectedThread || messages.length === 0) return
    const latest = messages[messages.length - 1]
    const replyTarget =
      latest.direction === "inbound"
        ? latest.reply_to || latest.from_address
        : selectedThread.participant_email

    const allCc = all
      ? [...(latest.cc_addresses || []), ...(latest.to_addresses || [])]
          .filter((addr) => addr !== fromEmail && addr !== replyTarget)
          .join(", ")
      : ""

    const cleanSub = selectedThread.subject.toLowerCase().startsWith("re:")
      ? selectedThread.subject
      : `Re: ${selectedThread.subject}`

    const quotedText = `\n\n---\nOn ${new Date(latest.created_at).toLocaleString()}, ${
      latest.from_name || latest.from_address
    } wrote:\n${latest.text_body || stripHtml(latest.html_body || "")}`

    setComposeMode("reply")
    setComposeEditorTab("plain")
    setReplyThreadId(selectedThread.id)
    setInReplyTo(latest.rfc_message_id || null)
    setReferences(latest.rfc_message_id || null)
    setToInput(replyTarget)
    setCcInput(allCc)
    setShowCcBcc(Boolean(allCc))
    setBccInput("")
    setSubject(cleanSub)
    setPlainBody(quotedText)
    setComposeDesign({
      ...DEFAULT_DESIGN,
      badge: "DIRECT REPLY",
      headline: cleanSub,
      body: `Hello,\n\nThank you for reaching out to FXVelora.${quotedText}`,
    })
    setRawHtml("")
    setAttachments([])
    setComposeOpen(true)
  }

  const startForward = () => {
    if (!selectedThread || messages.length === 0) return
    const latest = messages[messages.length - 1]
    const fwdSub = selectedThread.subject.toLowerCase().startsWith("fwd:")
      ? selectedThread.subject
      : `Fwd: ${selectedThread.subject}`

    const forwardedBlock = `\n\n---------- Forwarded message ---------\nFrom: ${
      latest.from_name ? `${latest.from_name} <${latest.from_address}>` : latest.from_address
    }\nDate: ${new Date(latest.created_at).toLocaleString()}\nSubject: ${latest.subject}\nTo: ${latest.to_addresses.join(", ")}\n\n${
      latest.text_body || stripHtml(latest.html_body || "")
    }`

    setComposeMode("forward")
    setComposeEditorTab("plain")
    setReplyThreadId(null)
    setInReplyTo(null)
    setReferences(null)
    setToInput("")
    setCcInput("")
    setBccInput("")
    setShowCcBcc(false)
    setSubject(fwdSub)
    setPlainBody(forwardedBlock)
    setRawHtml(latest.html_body || "")
    setAttachments(
      (latest.attachments || [])
        .filter((a) => a.storagePath)
        .map((a) => ({
          filename: a.filename,
          contentType: a.contentType,
          size: a.size,
          storagePath: a.storagePath,
        }))
    )
    setComposeOpen(true)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 10MB limit`)
        continue
      }
      const reader = new FileReader()
      reader.onload = () => {
        const result = String(reader.result || "")
        const base64 = result.includes(",") ? result.split(",")[1] : result
        setAttachments((prev) => [
          ...prev,
          {
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            size: file.size,
            contentBase64: base64,
          },
        ])
      }
      reader.readAsDataURL(file)
    }
    e.target.value = ""
  }

  const applyTemplateToComposer = (tplId: string) => {
    const found = templates.find((t) => t.id === tplId)
    if (!found) return
    setSubject(found.subject)
    if (found.design_json && found.design_json.headline) {
      setComposeDesign(found.design_json)
      setComposeEditorTab("branded")
    } else {
      setRawHtml(found.html_compiled)
      setComposeEditorTab("html")
    }
    toast.success(`Loaded template "${found.name}"`)
  }

  const handleSendOrDraft = async (saveAsDraft: boolean) => {
    setSending(true)
    try {
      let finalHtml = ""
      let finalText = ""

      if (composeEditorTab === "branded") {
        finalHtml = compileBrandedEmailHtml(composeDesign)
        finalText = `${composeDesign.headline}\n\n${composeDesign.body}`
      } else if (composeEditorTab === "html") {
        finalHtml = rawHtml
        finalText = stripHtml(rawHtml)
      } else {
        finalText = plainBody
        finalHtml = compileBrandedEmailHtml({
          badge: composeMode === "reply" ? "FXVELORA SUPPORT DESK" : "FXVELORA MESSAGE",
          headline: subject || "Message from FXVelora",
          body: plainBody,
          accentColor: "#027801",
        })
      }

      const res = await fetch("/api/admin/mail/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: composeMode,
          saveAsDraft,
          threadId: replyThreadId,
          fromEmail,
          to: toInput,
          cc: ccInput,
          bcc: bccInput,
          subject,
          html: finalHtml,
          text: finalText,
          inReplyTo,
          references,
          attachments,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send email")

      toast.success(saveAsDraft ? "Saved to Drafts" : "Email sent via Resend")
      setComposeOpen(false)

      // Refresh thread if currently open, or reload thread list
      if (replyThreadId && selectedThread?.id === replyThreadId) {
        await openThread(selectedThread)
      } else {
        window.location.reload()
      }
    } catch (err: any) {
      toast.error(err.message || "Email send failed")
    } finally {
      setSending(false)
    }
  }

  const handleSaveTemplate = async () => {
    if (!tplName.trim()) {
      toast.error("Template name is required")
      return
    }
    setSavingTemplate(true)
    try {
      const compiled = compileBrandedEmailHtml(tplDesign)
      const res = await fetch("/api/admin/mail/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingTemplateId,
          name: tplName,
          category: tplCategory,
          subject: tplSubject,
          design_json: tplDesign,
          html_compiled: compiled,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to save template")

      if (editingTemplateId) {
        setTemplates((prev) => prev.map((t) => (t.id === editingTemplateId ? data.template : t)))
      } else {
        setTemplates((prev) => [data.template, ...prev])
        setEditingTemplateId(data.template.id)
      }
      toast.success("Email template saved")
    } catch (err: any) {
      toast.error(err.message || "Failed to save template")
    } finally {
      setSavingTemplate(false)
    }
  }

  const handleDeleteTemplate = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/mail/templates?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete template")
      setTemplates((prev) => prev.filter((t) => t.id !== id))
      if (editingTemplateId === id) setEditingTemplateId(null)
      toast.success("Template deleted")
    } catch (err: any) {
      toast.error(err.message || "Delete failed")
    }
  }

  const compiledDesignerPreview = useMemo(() => compileBrandedEmailHtml(tplDesign), [tplDesign])
  const compiledComposerPreview = useMemo(() => compileBrandedEmailHtml(composeDesign), [composeDesign])

  const folderItems: Array<{ id: FolderFilter; label: string; icon: any; count?: number }> = [
    { id: "inbox", label: "Inbox", icon: Inbox, count: unreadCount },
    { id: "starred", label: "Starred", icon: Star },
    { id: "sent", label: "Sent", icon: Send },
    { id: "drafts", label: "Drafts", icon: FileText },
    { id: "archive", label: "Archive", icon: Archive },
    { id: "trash", label: "Trash", icon: Trash2 },
    { id: "designer", label: "Email Designer", icon: Palette },
  ]

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            FXVelora Email Center
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Compose, design, receive, reply, and forward emails via Resend (@fxvelora.com)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncInbox}
            disabled={syncing}
            className="rounded-full gap-2 bento-press"
          >
            <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
            Sync Inbox
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveFolder("designer")
              setSelectedThread(null)
            }}
            className="rounded-full gap-2 bento-press"
          >
            <Palette className="h-4 w-4" />
            Designer
          </Button>
          <Button
            size="sm"
            onClick={startCompose}
            className="rounded-full gap-2 bg-[#027801] hover:bg-[#025e01] text-white px-5 bento-press"
          >
            <Plus className="h-4 w-4" />
            Compose
          </Button>
        </div>
      </div>

      {/* Folder Rail + Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT FOLDER NAVIGATION */}
        <div className="lg:col-span-2 bento-card p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
          {folderItems.map((item) => {
            const isActive = activeFolder === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveFolder(item.id)
                  if (item.id === "designer") setSelectedThread(null)
                }}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all active:scale-95",
                  isActive
                    ? "bg-primary text-primary-foreground dark:bg-white dark:text-black shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      isActive ? "bg-black/15" : "bg-primary/15 text-primary"
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* MAIN AREA: DESIGNER STUDIO OR 2-PANE INBOX/READER */}
        {activeFolder === "designer" ? (
          <div className="lg:col-span-10 grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Template Controls & Block Editor */}
            <div className="xl:col-span-5 bento-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> Branded Email Designer
                </h2>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full text-xs"
                  onClick={() => {
                    setEditingTemplateId(null)
                    setTplName("Custom FXVelora Template")
                    setTplSubject("Important Notice from FXVelora")
                    setTplDesign(DEFAULT_DESIGN)
                  }}
                >
                  + New
                </Button>
              </div>

              {/* Saved Templates Quick Selector */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Saved Templates</Label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs cursor-pointer transition-colors",
                        editingTemplateId === tpl.id
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-border bg-muted/30 hover:bg-muted"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTemplateId(tpl.id)
                          setTplName(tpl.name)
                          setTplCategory(tpl.category)
                          setTplSubject(tpl.subject)
                          setTplDesign(tpl.design_json || DEFAULT_DESIGN)
                        }}
                      >
                        {tpl.name}
                      </button>
                      {!tpl.is_system && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTemplate(tpl.id)}
                          className="text-muted-foreground hover:text-destructive ml-1"
                          aria-label="Delete template"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                <div className="space-y-1">
                  <Label className="text-xs">Template Name</Label>
                  <Input value={tplName} onChange={(e) => setTplName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Category</Label>
                  <Select value={tplCategory} onValueChange={setTplCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom</SelectItem>
                      <SelectItem value="onboarding">Onboarding</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                      <SelectItem value="transactional">Transactional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Email Subject</Label>
                <Input value={tplSubject} onChange={(e) => setTplSubject(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Header Badge</Label>
                  <Input
                    value={tplDesign.badge || ""}
                    onChange={(e) => setTplDesign({ ...tplDesign, badge: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Brand Accent</Label>
                  <Select
                    value={tplDesign.accentColor || "#027801"}
                    onValueChange={(v) => setTplDesign({ ...tplDesign, accentColor: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="#027801">FXVelora Green (#027801)</SelectItem>
                      <SelectItem value="#00153a">FXVelora Navy (#00153a)</SelectItem>
                      <SelectItem value="#0f766e">Emerald Teal (#0f766e)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Headline</Label>
                <Input
                  value={tplDesign.headline}
                  onChange={(e) => setTplDesign({ ...tplDesign, headline: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Message Body</Label>
                <Textarea
                  rows={4}
                  value={tplDesign.body}
                  onChange={(e) => setTplDesign({ ...tplDesign, body: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Highlight Label</Label>
                  <Input
                    value={tplDesign.highlightLabel || ""}
                    onChange={(e) => setTplDesign({ ...tplDesign, highlightLabel: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Highlight Value</Label>
                  <Input
                    value={tplDesign.highlightValue || ""}
                    onChange={(e) => setTplDesign({ ...tplDesign, highlightValue: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">CTA Button Text</Label>
                  <Input
                    value={tplDesign.ctaLabel || ""}
                    onChange={(e) => setTplDesign({ ...tplDesign, ctaLabel: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CTA URL</Label>
                  <Input
                    value={tplDesign.ctaUrl || ""}
                    onChange={(e) => setTplDesign({ ...tplDesign, ctaUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button onClick={handleSaveTemplate} disabled={savingTemplate} className="flex-1 rounded-full">
                  {savingTemplate && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Template
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => {
                    startCompose()
                    setSubject(tplSubject)
                    setComposeDesign(tplDesign)
                    setComposeEditorTab("branded")
                  }}
                >
                  Use in Compose
                </Button>
              </div>
            </div>

            {/* Live Branded Email Preview */}
            <div className="xl:col-span-7 bento-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">Live Email Preview</h3>
                  <p className="text-xs text-muted-foreground">Subject: {tplSubject}</p>
                </div>
                <div className="inline-flex rounded-full border border-border p-1 bg-muted/40">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("desktop")}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5",
                      previewViewport === "desktop" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <Monitor className="h-3.5 w-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("mobile")}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5",
                      previewViewport === "mobile" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Mobile
                  </button>
                </div>
              </div>

              <div className="flex justify-center rounded-2xl border border-border bg-muted/30 p-4 overflow-x-auto">
                <iframe
                  title="FXVelora Template Preview"
                  sandbox=""
                  srcDoc={compiledDesignerPreview}
                  className={cn(
                    "h-[560px] rounded-xl border border-border bg-white transition-all duration-300",
                    previewViewport === "mobile" ? "w-[360px]" : "w-full"
                  )}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-10 grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* MIDDLE THREAD LIST (hidden on mobile when a thread is selected) */}
            <div
              className={cn(
                "lg:col-span-5 bento-card overflow-hidden flex flex-col min-h-[540px]",
                selectedThread ? "hidden lg:flex" : "flex"
              )}
            >
              <div className="p-3.5 border-b border-border space-y-2.5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search sender, subject, or message..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-xs"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase text-muted-foreground">
                    {activeFolder} ({filteredThreads.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setUnreadOnly((v) => !v)}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors",
                      unreadOnly
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Unread only
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-border/60">
                {filteredThreads.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Inbox className="h-9 w-9 mx-auto text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">No conversations in {activeFolder}</p>
                  </div>
                ) : (
                  filteredThreads.map((thread) => {
                    const isSelected = selectedThread?.id === thread.id
                    const initials = (thread.participant_name || thread.participant_email || "FX")
                      .slice(0, 2)
                      .toUpperCase()

                    return (
                      <div
                        key={thread.id}
                        onClick={() => openThread(thread)}
                        className={cn(
                          "p-3.5 cursor-pointer transition-colors hover:bg-muted/40 flex items-start gap-3",
                          isSelected && "bg-primary/10",
                          thread.is_unread && "bg-muted/25"
                        )}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00153a] text-xs font-bold text-white">
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={cn(
                                "text-xs truncate",
                                thread.is_unread ? "font-bold text-foreground" : "font-medium text-foreground/90"
                              )}
                            >
                              {thread.participant_name || thread.participant_email}
                            </p>
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {new Date(thread.last_message_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p
                            className={cn(
                              "text-xs truncate mt-0.5",
                              thread.is_unread ? "font-semibold text-foreground" : "text-foreground/80"
                            )}
                          >
                            {thread.subject}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                            {thread.snippet || "—"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            updateThread(thread.id, { is_starred: !thread.is_starred })
                          }}
                          className="text-muted-foreground hover:text-amber-400 shrink-0 mt-0.5"
                          aria-label="Star conversation"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              thread.is_starred && "fill-amber-400 text-amber-400"
                            )}
                          />
                        </button>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* RIGHT THREAD READER */}
            <div
              className={cn(
                "lg:col-span-7 bento-card flex flex-col min-h-[540px]",
                !selectedThread ? "hidden lg:flex" : "flex"
              )}
            >
              {!selectedThread ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Send className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">Select a conversation</h3>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Read inbound client messages, inspect Resend delivery status, reply in-thread, or forward to another desk.
                  </p>
                  <Button size="sm" onClick={startCompose} className="rounded-full mt-2">
                    Compose New Email
                  </Button>
                </div>
              ) : (
                <>
                  {/* Thread Toolbar */}
                  <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="lg:hidden h-8 w-8 rounded-full shrink-0"
                        onClick={() => setSelectedThread(null)}
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-foreground truncate">
                          {selectedThread.subject}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{selectedThread.participant_email}</span>
                          {selectedThread.linked_user_id && (
                            <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-500 gap-1">
                              <UserCheck className="h-3 w-3" /> Registered Investor
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button size="sm" variant="outline" className="h-8 rounded-full text-xs gap-1" onClick={() => startReply(false)}>
                        <Reply className="h-3.5 w-3.5" /> Reply
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 rounded-full text-xs gap-1" onClick={() => startReply(true)}>
                        <ReplyAll className="h-3.5 w-3.5" /> All
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 rounded-full text-xs gap-1" onClick={startForward}>
                        <Forward className="h-3.5 w-3.5" /> Forward
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full"
                        title="Archive"
                        onClick={() => updateThread(selectedThread.id, { folder: "archive" })}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full text-destructive"
                        title={selectedThread.folder === "trash" ? "Delete permanently" : "Move to Trash"}
                        onClick={() =>
                          selectedThread.folder === "trash"
                            ? deleteThreadForever(selectedThread.id)
                            : updateThread(selectedThread.id, { folder: "trash" })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Conversation Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {loadingThread ? (
                      <div className="flex items-center justify-center py-16 text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading thread...
                      </div>
                    ) : (
                      messages.map((msg) => (
                        <div
                          key={msg.id}
                          className="rounded-2xl border border-border/80 bg-muted/20 overflow-hidden"
                        >
                          <div className="p-3.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-2 bg-card/60">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-foreground">
                                  {msg.from_name || msg.from_address}
                                </span>
                                <span className="text-xs text-muted-foreground font-mono">
                                  &lt;{msg.from_address}&gt;
                                </span>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-[10px] capitalize",
                                    msg.direction === "inbound"
                                      ? "border-sky-500/40 text-sky-400"
                                      : "border-emerald-500/40 text-emerald-400"
                                  )}
                                >
                                  {msg.direction} &middot; {msg.status}
                                </Badge>
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                                To: {msg.to_addresses.join(", ") || "—"}
                                {msg.cc_addresses?.length > 0 ? ` · Cc: ${msg.cc_addresses.join(", ")}` : ""}
                              </p>
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              {new Date(msg.created_at).toLocaleString()}
                            </span>
                          </div>

                          <div className="p-3.5">
                            {msg.html_body ? (
                              <iframe
                                title={`Email ${msg.id}`}
                                sandbox=""
                                srcDoc={msg.html_body}
                                className="w-full min-h-[260px] rounded-xl border border-border/60 bg-white"
                              />
                            ) : (
                              <pre className="whitespace-pre-wrap font-sans text-sm text-foreground leading-relaxed">
                                {msg.text_body || "(Empty message)"}
                              </pre>
                            )}

                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap gap-2">
                                {msg.attachments.map((att, idx) => (
                                  <div
                                    key={idx}
                                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs"
                                  >
                                    <Paperclip className="h-3.5 w-3.5 text-primary" />
                                    <span className="truncate max-w-[180px]">{att.filename}</span>
                                    {att.storagePath && (
                                      <a
                                        href={`/api/admin/mail/attachment?path=${encodeURIComponent(
                                          att.storagePath
                                        )}&filename=${encodeURIComponent(att.filename)}`}
                                        className="text-primary hover:underline inline-flex items-center"
                                        title="Download"
                                      >
                                        <Download className="h-3.5 w-3.5" />
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* COMPOSE / DESIGN / REPLY / FORWARD DIALOG */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-primary" />
              {composeMode === "reply"
                ? "Reply to Conversation"
                : composeMode === "forward"
                  ? "Forward Email"
                  : "Compose Email"}
            </DialogTitle>
            <DialogDescription>
              Send branded or direct emails from your verified @fxvelora.com domain via Resend.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* From & Template Loader */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">From Identity</Label>
                <Select value={fromEmail} onValueChange={setFromEmail}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SENDER_IDENTITIES.map((s) => (
                      <SelectItem key={s.email} value={s.email}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Load Saved Template (Optional)</Label>
                <Select onValueChange={applyTemplateToComposer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* To + User Directory Picker */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">To (comma-separated)</Label>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setUserSearchOpen((v) => !v)}
                    className="text-primary hover:underline font-medium"
                  >
                    {userSearchOpen ? "Hide Client Picker" : "+ Pick Registered Client"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCcBcc((v) => !v)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    CC / BCC
                  </button>
                </div>
              </div>
              <Input
                placeholder="client@example.com"
                value={toInput}
                onChange={(e) => setToInput(e.target.value)}
              />

              {userSearchOpen && (
                <div className="rounded-xl border border-border bg-muted/30 p-2 max-h-36 overflow-y-auto flex flex-wrap gap-1.5">
                  {usersDirectory.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        const existing = toInput
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                        if (!existing.includes(u.email)) {
                          setToInput([...existing, u.email].join(", "))
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] hover:border-primary"
                    >
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                      <span>{u.full_name || u.email}</span>
                      <span className="text-muted-foreground">({u.email})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {showCcBcc && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">CC</Label>
                  <Input
                    placeholder="cc@example.com"
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">BCC</Label>
                  <Input
                    placeholder="bcc@example.com"
                    value={bccInput}
                    onChange={(e) => setBccInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs">Subject</Label>
              <Input
                placeholder="Enter email subject..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            {/* Editor Mode Switcher */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border pb-2">
              {[
                { id: "branded", label: "Visual Branded Designer", icon: Palette },
                { id: "plain", label: "Quick Text / Reply", icon: FileText },
                { id: "html", label: "Custom HTML", icon: Code2 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setComposeEditorTab(tab.id as any)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                    composeEditorTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            {composeEditorTab === "branded" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Badge</Label>
                      <Input
                        value={composeDesign.badge || ""}
                        onChange={(e) => setComposeDesign({ ...composeDesign, badge: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Headline</Label>
                      <Input
                        value={composeDesign.headline}
                        onChange={(e) => setComposeDesign({ ...composeDesign, headline: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Body Copy</Label>
                    <Textarea
                      rows={5}
                      value={composeDesign.body}
                      onChange={(e) => setComposeDesign({ ...composeDesign, body: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Highlight Label</Label>
                      <Input
                        value={composeDesign.highlightLabel || ""}
                        onChange={(e) =>
                          setComposeDesign({ ...composeDesign, highlightLabel: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Highlight Value</Label>
                      <Input
                        value={composeDesign.highlightValue || ""}
                        onChange={(e) =>
                          setComposeDesign({ ...composeDesign, highlightValue: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">CTA Label</Label>
                      <Input
                        value={composeDesign.ctaLabel || ""}
                        onChange={(e) => setComposeDesign({ ...composeDesign, ctaLabel: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">CTA URL</Label>
                      <Input
                        value={composeDesign.ctaUrl || ""}
                        onChange={(e) => setComposeDesign({ ...composeDesign, ctaUrl: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" /> Live Branded Preview
                  </Label>
                  <iframe
                    title="Composer Branded Preview"
                    sandbox=""
                    srcDoc={compiledComposerPreview}
                    className="w-full h-[340px] rounded-xl border border-border bg-white"
                  />
                </div>
              </div>
            )}

            {composeEditorTab === "plain" && (
              <div className="space-y-1.5">
                <Label className="text-xs">Message</Label>
                <Textarea
                  rows={8}
                  placeholder="Write your email message..."
                  value={plainBody}
                  onChange={(e) => setPlainBody(e.target.value)}
                />
              </div>
            )}

            {composeEditorTab === "html" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">HTML Source</Label>
                  <Textarea
                    rows={10}
                    className="font-mono text-xs"
                    value={rawHtml}
                    onChange={(e) => setRawHtml(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">HTML Preview</Label>
                  <iframe
                    title="Raw HTML Preview"
                    sandbox=""
                    srcDoc={rawHtml}
                    className="w-full h-[240px] rounded-xl border border-border bg-white"
                  />
                </div>
              </div>
            )}

            {/* Attachments */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-xs flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5" /> Attachments ({attachments.length})
                </Label>
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium hover:bg-muted">
                  <Plus className="h-3.5 w-3.5" /> Add File
                  <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                </label>
              </div>
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs"
                    >
                      <Paperclip className="h-3 w-3" />
                      <span className="truncate max-w-[160px]">{att.filename}</span>
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setComposeOpen(false)} disabled={sending}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => handleSendOrDraft(true)} disabled={sending}>
              Save Draft
            </Button>
            <Button
              onClick={() => handleSendOrDraft(false)}
              disabled={sending}
              className="bg-[#027801] hover:bg-[#025e01] text-white"
            >
              {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
