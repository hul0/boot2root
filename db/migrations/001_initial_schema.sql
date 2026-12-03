-- Boot2Root Initial PostgreSQL Schema
-- All timestamps stored in UTC (TIMESTAMPTZ) and converted to Asia/Kolkata for presentation.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Core Identity & RBAC
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users (firebase_uid);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('participant', 'organizer', 'admin'))
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role_id INT NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES users (id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles (user_id);

-- Participant Profiles
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  college TEXT NOT NULL,
  department TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  contact_email TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  onboarding_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_participants_college ON participants (college);
CREATE INDEX IF NOT EXISTS idx_participants_academic_year ON participants (academic_year);

-- Event Configuration
CREATE TABLE IF NOT EXISTS event_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES users (id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Four-Week Programme Curriculum
CREATE TABLE IF NOT EXISTS programme_weeks (
  week_number INT PRIMARY KEY CHECK (week_number BETWEEN 1 AND 4),
  theme TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  speaker_profile TEXT NOT NULL,
  learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  practical_activity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'available', 'in_progress', 'completed', 'locked')),
  duration_minutes INT NOT NULL DEFAULT 120,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Live Webinar Sessions
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number INT NOT NULL REFERENCES programme_weeks (week_number) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  speaker_name TEXT,
  speaker_role TEXT,
  speaker_org TEXT,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  platform TEXT NOT NULL DEFAULT 'Google Meet',
  meeting_url TEXT,
  access_policy TEXT NOT NULL DEFAULT 'registered_before_start' CHECK (
    access_policy IN ('always_authenticated', 'registered_before_start', 'manual_open', 'closed')
  ),
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (
    status IN ('upcoming', 'available', 'ended', 'postponed')
  ),
  instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_week ON sessions (week_number);
CREATE INDEX IF NOT EXISTS idx_sessions_starts_at ON sessions (starts_at);

-- Learning Resources (External URLs only)
CREATE TABLE IF NOT EXISTS learning_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number INT NOT NULL REFERENCES programme_weeks (week_number) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  resource_type TEXT NOT NULL CHECK (
    resource_type IN ('pdf', 'link', 'video', 'instructions', 'download')
  ),
  external_url TEXT NOT NULL,
  access_policy TEXT NOT NULL DEFAULT 'authenticated' CHECK (access_policy IN ('public', 'authenticated')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learning_resources_week ON learning_resources (week_number, sort_order);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('General', 'Important', 'Schedule', 'Learning', 'Competition')
  ),
  is_important BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_status_published ON announcements (status, published_at DESC);

CREATE TABLE IF NOT EXISTS announcement_reads (
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  announcement_id UUID NOT NULL REFERENCES announcements (id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, announcement_id)
);

-- Weekly Challenges
CREATE TABLE IF NOT EXISTS challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number INT NOT NULL REFERENCES programme_weeks (week_number) ON DELETE CASCADE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  points INT NOT NULL CHECK (points >= 0),
  flag_hmac TEXT NOT NULL,
  external_url TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  available_from TIMESTAMPTZ,
  deadline_at TIMESTAMPTZ,
  max_attempts INT CHECK (max_attempts IS NULL OR max_attempts > 0),
  created_by UUID REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_challenges_week_enabled ON challenges (week_number, is_enabled);

CREATE TABLE IF NOT EXISTS challenge_hints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES challenges (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_challenge_hints_challenge ON challenge_hints (challenge_id, sort_order);

CREATE TABLE IF NOT EXISTS challenge_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES challenges (id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES participants (id) ON DELETE CASCADE,
  is_correct BOOLEAN NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_challenge_participant ON challenge_submissions (challenge_id, participant_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON challenge_submissions (submitted_at DESC);

-- Authoritative Score Ledger
CREATE TABLE IF NOT EXISTS score_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants (id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES challenges (id) ON DELETE SET NULL,
  points_delta INT NOT NULL,
  reason TEXT NOT NULL,
  awarded_by UUID REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent duplicate positive challenge point awards per participant
CREATE UNIQUE INDEX IF NOT EXISTS uq_score_ledger_participant_challenge_award
  ON score_ledger (participant_id, challenge_id)
  WHERE challenge_id IS NOT NULL AND points_delta > 0;

CREATE INDEX IF NOT EXISTS idx_score_ledger_participant ON score_ledger (participant_id, created_at);

-- Immutable Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users (id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs (actor_user_id, created_at DESC);

-- External Integrations (e.g., CTFd configuration)
CREATE TABLE IF NOT EXISTS external_integrations (
  key TEXT PRIMARY KEY,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users (id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
