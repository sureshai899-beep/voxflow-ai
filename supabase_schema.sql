-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Organizations (Tenancy Root)
CREATE TABLE public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'starter',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Users (Linked to Auth + Organization)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    organization_id UUID REFERENCES public.organizations(id),
    role TEXT CHECK (role IN ('admin', 'agent', 'supervisor', 'viewer')),
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Leads (CRM)
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES public.organizations(id) NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    status TEXT CHECK (status IN ('new', 'contacted', 'qualified', 'proposal', 'closed')),
    value NUMERIC,
    score INTEGER DEFAULT 0,
    last_contacted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tickets (Support)
CREATE TABLE public.tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES public.organizations(id) NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assigned_to UUID REFERENCES public.users(id),
    customer_email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Calls / Interactions (Voice History)
CREATE TABLE public.calls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES public.organizations(id) NOT NULL,
    session_id TEXT UNIQUE, -- External/Twilio session identifier
    agent_id UUID, -- Virtual Agent ID (or user ID if human)
    customer_phone TEXT,
    duration_seconds INTEGER,
    status TEXT CHECK (status IN ('completed', 'missed', 'failed', 'ongoing')),
    recording_url TEXT,
    transcript TEXT,
    intent_label TEXT,
    confidence_score NUMERIC,
    handoff_reason TEXT,
    sip_jitter NUMERIC,
    packet_loss NUMERIC,
    latency_p95 NUMERIC, -- 95th percentile latency (ms)
    tts_duration NUMERIC, -- Time spent in TTS generation (ms)
    asr_confidence_history JSONB DEFAULT '[]'::jsonb, -- Array of (timestamp, score)
    sentiment_score INTEGER, -- 0-100
    sentiment_label TEXT,
    summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Knowledge Base (RAG Sources)
CREATE TABLE public.knowledge_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES public.organizations(id) NOT NULL,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('file', 'url', 'text')),
    status TEXT DEFAULT 'pending', -- pending, crawling, indexed, error
    metadata JSONB DEFAULT '{}'::jsonb,
    vector_id TEXT, -- ID in vector database
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;

-- Help functions for RLS
CREATE OR REPLACE FUNCTION auth.org_id() 
RETURNS UUID AS $$
  SELECT NULLIF(current_setting('request.jwt.claims', true)::json->'app_metadata'->>'organization_id', '')::UUID;
$$ LANGUAGE SQL STABLE;

-- 1. Organizations Policy
CREATE POLICY "Users can view their own organization" ON public.organizations
    FOR SELECT USING (id = auth.org_id());

-- 2. Users Policy
CREATE POLICY "Users can view teammates" ON public.users
    FOR SELECT USING (organization_id = auth.org_id());
CREATE POLICY "Admins can manage users" ON public.users
    FOR ALL USING (organization_id = auth.org_id() AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');

-- 3. Leads Policy
CREATE POLICY "Org-based lead access" ON public.leads
    FOR ALL USING (organization_id = auth.org_id());

-- 4. Tickets Policy
CREATE POLICY "Org-based ticket access" ON public.tickets
    FOR ALL USING (organization_id = auth.org_id());

-- 5. Calls Policy
CREATE POLICY "Org-based call access" ON public.calls
    FOR ALL USING (organization_id = auth.org_id());

-- 6. Knowledge Sources Policy
CREATE POLICY "Org-based knowledge access" ON public.knowledge_sources
    FOR ALL USING (organization_id = auth.org_id());

-- High-Level Admin Bypass (Optional but recommended for system maintenance)
-- CREATE POLICY "Super Admin Bypass" ON public.leads 
--     FOR ALL TO authenticated USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'super_admin');