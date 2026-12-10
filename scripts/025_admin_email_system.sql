-- ==========================================================
-- 025: FXVELORA ADMIN RESEND EMAIL CENTER
-- Creates email_threads, email_messages, email_templates,
-- RLS policies (admin-only), storage bucket, and seed templates.
-- IDEMPOTENT: safe to re-run.
-- ==========================================================

-- 1. Email Threads
CREATE TABLE IF NOT EXISTS public.email_threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject TEXT NOT NULL DEFAULT '(No Subject)',
    participant_email TEXT NOT NULL,
    participant_name TEXT,
    linked_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    folder TEXT NOT NULL DEFAULT 'inbox' CHECK (folder IN ('inbox', 'sent', 'drafts', 'archive', 'trash')),
    is_unread BOOLEAN NOT NULL DEFAULT false,
    is_starred BOOLEAN NOT NULL DEFAULT false,
    snippet TEXT,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Email Messages
CREATE TABLE IF NOT EXISTS public.email_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    thread_id UUID NOT NULL REFERENCES public.email_threads(id) ON DELETE CASCADE,
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    resend_email_id TEXT,
    rfc_message_id TEXT,
    in_reply_to TEXT,
    from_address TEXT NOT NULL,
    from_name TEXT,
    to_addresses TEXT[] NOT NULL DEFAULT '{}',
    cc_addresses TEXT[] NOT NULL DEFAULT '{}',
    bcc_addresses TEXT[] NOT NULL DEFAULT '{}',
    reply_to TEXT,
    subject TEXT NOT NULL DEFAULT '(No Subject)',
    html_body TEXT,
    text_body TEXT,
    status TEXT NOT NULL DEFAULT 'sent',
    attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
    sent_by_admin_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Email Templates (Visual Designer + Reusable Templates)
CREATE TABLE IF NOT EXISTS public.email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'custom',
    subject TEXT NOT NULL,
    design_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    html_compiled TEXT NOT NULL,
    is_system BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_email_threads_folder_last ON public.email_threads(folder, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_threads_participant ON public.email_threads(participant_email);
CREATE INDEX IF NOT EXISTS idx_email_messages_thread_id ON public.email_messages(thread_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_email_messages_resend_id ON public.email_messages(resend_email_id);
CREATE INDEX IF NOT EXISTS idx_email_messages_rfc_id ON public.email_messages(rfc_message_id);

-- Row Level Security
ALTER TABLE public.email_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins full access email_threads" ON public.email_threads;
CREATE POLICY "Admins full access email_threads" ON public.email_threads
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins full access email_messages" ON public.email_messages;
CREATE POLICY "Admins full access email_messages" ON public.email_messages
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins full access email_templates" ON public.email_templates;
CREATE POLICY "Admins full access email_templates" ON public.email_templates
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()));

-- Private Storage Bucket for Email Attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('email-attachments', 'email-attachments', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admins can manage email attachments" ON storage.objects;
CREATE POLICY "Admins can manage email attachments" ON storage.objects
    FOR ALL TO authenticated
    USING (
        bucket_id = 'email-attachments'
        AND EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
    )
    WITH CHECK (
        bucket_id = 'email-attachments'
        AND EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
    );

-- Seed Starter FXVelora Templates (idempotent by name check)
INSERT INTO public.email_templates (name, category, subject, design_json, html_compiled, is_system)
SELECT
    'FXVelora Executive Welcome',
    'onboarding',
    'Welcome to FXVelora — Your Institutional Account is Ready',
    '{
        "badge": "ACCOUNT ONBOARDING",
        "headline": "Welcome to FXVelora",
        "body": "Thank you for joining FXVelora. Your trading and investment workspace at fxvelora.com is now active. Complete your KYC verification and fund your wallet to unlock copy trading, AI Future Markets portfolios, and priority execution.",
        "highlightLabel": "Registration Bonus",
        "highlightValue": "$10.00 Credited",
        "ctaLabel": "Open Your Dashboard",
        "ctaUrl": "https://fxvelora.com/dashboard",
        "accentColor": "#027801"
    }'::jsonb,
    '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f6f9;font-family:Segoe UI,Arial,sans-serif;"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:36px 16px;"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;"><tr><td style="background:#00153a;padding:28px 32px;border-bottom:3px solid #027801;"><span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">FX<span style="color:#4ade80;">Velora</span></span></td></tr><tr><td style="padding:32px;"><p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#027801;text-transform:uppercase;">ACCOUNT ONBOARDING</p><h1 style="margin:0 0 16px;font-size:24px;color:#0f172a;">Welcome to FXVelora</h1><p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#475569;">Thank you for joining FXVelora. Your trading and investment workspace at fxvelora.com is now active. Complete your KYC verification and fund your wallet to unlock copy trading, AI Future Markets portfolios, and priority execution.</p><div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin:0 0 24px;"><p style="margin:0;font-size:11px;color:#166534;text-transform:uppercase;font-weight:700;">Registration Bonus</p><p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#0f172a;">$10.00 Credited</p></div><a href="https://fxvelora.com/dashboard" style="display:inline-block;background:#027801;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">Open Your Dashboard</a></td></tr><tr><td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#64748b;">&copy; 2026 FX Velora LTD. &middot; <a href="https://fxvelora.com" style="color:#027801;text-decoration:none;">fxvelora.com</a></td></tr></table></td></tr></table></body></html>',
    true
WHERE NOT EXISTS (SELECT 1 FROM public.email_templates WHERE name = 'FXVelora Executive Welcome');

INSERT INTO public.email_templates (name, category, subject, design_json, html_compiled, is_system)
SELECT
    'VIP Portfolio & Yield Update',
    'marketing',
    'Exclusive FXVelora Portfolio Allocation Opportunity',
    '{
        "badge": "INSTITUTIONAL BRIEFING",
        "headline": "High-Yield Portfolio Window Open",
        "body": "Our quantitative desk has opened fresh allocation slots across Platinum VIP and AI Infrastructure portfolios. Review projected returns and lock in your capital allocation directly from your dashboard.",
        "highlightLabel": "Target Allocation Yield",
        "highlightValue": "Up to 8.0% Daily / 22.5% APY",
        "ctaLabel": "Explore Portfolios",
        "ctaUrl": "https://fxvelora.com/dashboard/investments",
        "accentColor": "#027801"
    }'::jsonb,
    '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f6f9;font-family:Segoe UI,Arial,sans-serif;"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:36px 16px;"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;"><tr><td style="background:#00153a;padding:28px 32px;border-bottom:3px solid #027801;"><span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">FX<span style="color:#4ade80;">Velora</span></span></td></tr><tr><td style="padding:32px;"><p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#027801;text-transform:uppercase;">INSTITUTIONAL BRIEFING</p><h1 style="margin:0 0 16px;font-size:24px;color:#0f172a;">High-Yield Portfolio Window Open</h1><p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#475569;">Our quantitative desk has opened fresh allocation slots across Platinum VIP and AI Infrastructure portfolios. Review projected returns and lock in your capital allocation directly from your dashboard.</p><div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin:0 0 24px;"><p style="margin:0;font-size:11px;color:#166534;text-transform:uppercase;font-weight:700;">Target Allocation Yield</p><p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#0f172a;">Up to 8.0% Daily / 22.5% APY</p></div><a href="https://fxvelora.com/dashboard/investments" style="display:inline-block;background:#027801;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">Explore Portfolios</a></td></tr><tr><td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#64748b;">&copy; 2026 FX Velora LTD. &middot; <a href="https://fxvelora.com" style="color:#027801;text-decoration:none;">fxvelora.com</a></td></tr></table></td></tr></table></body></html>',
    true
WHERE NOT EXISTS (SELECT 1 FROM public.email_templates WHERE name = 'VIP Portfolio & Yield Update');

INSERT INTO public.email_templates (name, category, subject, design_json, html_compiled, is_system)
SELECT
    'Client Support Follow-Up',
    'transactional',
    'Update on Your FXVelora Support Inquiry',
    '{
        "badge": "CLIENT DESK RESPONSE",
        "headline": "We Have Updated Your Request",
        "body": "Our specialist desk has reviewed your account inquiry. Please reply directly to this email or contact our 24/7 WhatsApp desk at +1 (425) 560-3050 if you need immediate follow-up.",
        "highlightLabel": "Direct Desk Line",
        "highlightValue": "+1 (425) 560-3050 · support@fxvelora.com",
        "ctaLabel": "Visit Client Portal",
        "ctaUrl": "https://fxvelora.com/dashboard",
        "accentColor": "#00153a"
    }'::jsonb,
    '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f6f9;font-family:Segoe UI,Arial,sans-serif;"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:36px 16px;"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;"><tr><td style="background:#00153a;padding:28px 32px;border-bottom:3px solid #027801;"><span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">FX<span style="color:#4ade80;">Velora</span></span></td></tr><tr><td style="padding:32px;"><p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#00153a;text-transform:uppercase;">CLIENT DESK RESPONSE</p><h1 style="margin:0 0 16px;font-size:24px;color:#0f172a;">We Have Updated Your Request</h1><p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#475569;">Our specialist desk has reviewed your account inquiry. Please reply directly to this email or contact our 24/7 WhatsApp desk at +1 (425) 560-3050 if you need immediate follow-up.</p><div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:16px 20px;margin:0 0 24px;"><p style="margin:0;font-size:11px;color:#00153a;text-transform:uppercase;font-weight:700;">Direct Desk Line</p><p style="margin:4px 0 0;font-size:16px;font-weight:700;color:#0f172a;">+1 (425) 560-3050 &middot; support@fxvelora.com</p></div><a href="https://fxvelora.com/dashboard" style="display:inline-block;background:#00153a;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">Visit Client Portal</a></td></tr><tr><td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#64748b;">&copy; 2026 FX Velora LTD. &middot; <a href="https://fxvelora.com" style="color:#027801;text-decoration:none;">fxvelora.com</a></td></tr></table></td></tr></table></body></html>',
    true
WHERE NOT EXISTS (SELECT 1 FROM public.email_templates WHERE name = 'Client Support Follow-Up');
