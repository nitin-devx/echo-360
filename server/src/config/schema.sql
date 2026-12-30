CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('marketing', 'admissions_advisor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,
    program VARCHAR(150) NOT NULL,
    title VARCHAR(255) NOT NULL,
    event_date TIMESTAMPTZ NOT NULL,
    audience TEXT NOT NULL,
    registration_goal INTEGER NOT NULL CHECK (registration_goal > 0),
    paid_budget NUMERIC(12, 2) NOT NULL CHECK (paid_budget >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'planned', 'launched')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    channel VARCHAR(50) NOT NULL
        CHECK (channel IN ('meta', 'linkedin', 'google_search', 'retargeting', 'organic', 'email')),
    audience TEXT NOT NULL,
    reason TEXT NOT NULL,
    suggested_budget NUMERIC(12, 2) NOT NULL CHECK (suggested_budget >= 0),
    cost_per_registration NUMERIC(12, 2) NOT NULL CHECK (cost_per_registration >= 0),
    estimated_registrations INTEGER NOT NULL DEFAULT 0 CHECK (estimated_registrations >= 0),
    selected BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (campaign_id, channel)
);

CREATE TABLE IF NOT EXISTS campaign_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL
        CHECK (type IN ('ad_copy', 'landing_page', 'registration_form')),
    channel VARCHAR(50),
    content JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'approved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaign_assets_campaign_id
ON campaign_assets(campaign_id);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    user_id VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL
        CHECK (action IN ('plan_approved', 'asset_edited', 'asset_approved',
                          'asset_regenerated', 'campaign_launched', 'budget_edited')),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);