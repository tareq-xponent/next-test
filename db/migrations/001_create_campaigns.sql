-- Migration: 001_create_campaigns
-- Requires PostgreSQL 13+ (for built-in gen_random_uuid())

CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  website_url TEXT NOT NULL,
  target_url TEXT NOT NULL,
  target_keyword VARCHAR(120) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT campaigns_name_not_blank CHECK (char_length(btrim(name)) > 0),
  CONSTRAINT campaigns_target_keyword_not_blank CHECK (char_length(btrim(target_keyword)) > 0),
  CONSTRAINT campaigns_website_url_http CHECK (website_url ~* '^https?://'),
  CONSTRAINT campaigns_target_url_http CHECK (target_url ~* '^https?://')
);

CREATE INDEX IF NOT EXISTS idx_campaigns_created_at
  ON campaigns (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_campaigns_target_keyword
  ON campaigns (lower(target_keyword));

CREATE OR REPLACE FUNCTION set_campaigns_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_campaigns_updated_at ON campaigns;

CREATE TRIGGER trg_campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION set_campaigns_updated_at();
