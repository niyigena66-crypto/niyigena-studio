-- ============================================================================
-- NIYIGENA STUDIO
-- STAGE 1 — DATABASE FOUNDATION
-- UNIFIED FINAL CANDIDATE
--
-- Baseline: 95a943d
-- Target branch: netlify-api-migration
--
-- STATUS: REVIEW ONLY
-- DO NOT RUN IN PRODUCTION WITHOUT EXPLICIT FOUNDER APPROVAL.
--
-- Preserves:
--   * Existing public.videos AI Studio columns and status lifecycle
--   * Existing videos_select_own policy
--   * Existing videos_updated_at trigger
--   * Existing public.set_updated_at() function
--
-- Security design:
--   * Public visitors: published rows + approved public columns only
--   * Authenticated users: existing owner access + published wall access
--   * Admin RPC execution: service_role only
--   * Admin identity and AAL2 must be verified by Stage 2 server layer
-- ============================================================================

BEGIN;

-- ============================================================================
-- 0. PRECONDITIONS
-- ============================================================================

DO $$
BEGIN
  IF to_regclass('public.videos') IS NULL THEN
    RAISE EXCEPTION 'Required table public.videos does not exist';
  END IF;

  IF to_regprocedure('public.set_updated_at()') IS NULL THEN
    RAISE EXCEPTION 'Required function public.set_updated_at() does not exist';
  END IF;
END;
$$;

-- ============================================================================
-- 1. ADDITIVE VIDEO COLUMNS
-- Do not modify existing AI Studio status column.
-- ============================================================================

ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS cloudflare_uid TEXT,
  ADD COLUMN IF NOT EXISTS copyright_confirmed BOOLEAN
    NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS copyright_confirmed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS featured BOOLEAN
    NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS stream_status TEXT
    NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS published_by UUID,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Allowed lifecycle states for the Public Video Wall.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.videos'::regclass
      AND conname = 'videos_stream_status_check'
  ) THEN
    ALTER TABLE public.videos
      ADD CONSTRAINT videos_stream_status_check
      CHECK (
        stream_status IN (
          'draft',
          'uploading',
          'processing',
          'ready',
          'published',
          'hidden',
          'delete_pending',
          'delete_failed'
        )
      );
  END IF;
END;
$$;

-- published_by must reference a real Supabase Auth user.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.videos'::regclass
      AND conname = 'videos_published_by_fkey'
  ) THEN
    ALTER TABLE public.videos
      ADD CONSTRAINT videos_published_by_fkey
      FOREIGN KEY (published_by)
      REFERENCES auth.users(id)
      ON DELETE SET NULL;
  END IF;
END;
$$;

-- At most one featured video.
CREATE UNIQUE INDEX IF NOT EXISTS videos_single_featured_idx
  ON public.videos ((featured))
  WHERE featured IS TRUE;

-- One non-empty Cloudflare UID per video.
CREATE UNIQUE INDEX IF NOT EXISTS videos_cloudflare_uid_unique_idx
  ON public.videos (cloudflare_uid)
  WHERE cloudflare_uid IS NOT NULL
    AND pg_catalog.length(pg_catalog.btrim(cloudflare_uid)) > 0;

-- ============================================================================
-- 2. TWO-ADMIN ALLOWLIST
-- Bootstrap is performed separately through a secure Founder runbook.
-- No administrator UUIDs or credentials are stored in this SQL file.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_admins (
  user_id UUID PRIMARY KEY
    REFERENCES auth.users(id) ON DELETE RESTRICT,

  role TEXT NOT NULL
    CHECK (role IN ('main_admin', 'backup_admin')),

  is_active BOOLEAN NOT NULL DEFAULT TRUE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),

  CONSTRAINT video_admins_unique_role UNIQUE (role)
);

ALTER TABLE public.video_admins ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.video_admins
  FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.video_admins
  TO service_role;

-- ============================================================================
-- 3. SINGLE-ROW EMERGENCY LOCK
-- Fail-closed: new installation starts locked.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_emergency_lock (
  id INTEGER PRIMARY KEY DEFAULT 1
    CHECK (id = 1),

  is_locked BOOLEAN NOT NULL DEFAULT TRUE,

  reason TEXT,

  updated_by UUID
    REFERENCES public.video_admins(user_id)
    ON DELETE RESTRICT,

  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

INSERT INTO public.video_emergency_lock (
  id,
  is_locked,
  reason
)
VALUES (
  1,
  TRUE,
  'Initial security lock'
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.video_emergency_lock ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.video_emergency_lock
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON TABLE public.video_emergency_lock
  TO service_role;

-- ============================================================================
-- 4. AUDIT LOGS
--
-- Successful RPC actions are logged in the same transaction.
-- Failed/denied RPC attempts must be logged by Stage 2 after catching errors.
-- A PostgreSQL exception rolls back writes made in that same transaction.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_audit_logs (
  id UUID PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),

  actor_type TEXT NOT NULL
    CHECK (actor_type IN ('server', 'admin', 'system')),

  actor_id UUID,

  action TEXT NOT NULL,

  result TEXT NOT NULL
    CHECK (result IN ('succeeded', 'failed', 'denied')),

  video_id UUID
    REFERENCES public.videos(id)
    ON DELETE SET NULL,

  cloudflare_uid TEXT,

  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,

  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

ALTER TABLE public.video_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.video_audit_logs
  FROM PUBLIC, anon, authenticated,
  service_role;

GRANT SELECT, INSERT ON TABLE public.video_audit_logs
  TO service_role;

-- ============================================================================
-- 5. UPDATED_AT TRIGGERS
-- Reuse the verified existing public.set_updated_at() function.
-- Do not drop or replace the existing videos_updated_at trigger.
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_trigger
    WHERE tgrelid = 'public.video_admins'::regclass
      AND tgname = 'trg_video_admins_updated_at'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER trg_video_admins_updated_at
      BEFORE UPDATE ON public.video_admins
      FOR EACH ROW
      EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_trigger
    WHERE tgrelid = 'public.video_emergency_lock'::regclass
      AND tgname = 'trg_video_emergency_lock_updated_at'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER trg_video_emergency_lock_updated_at
      BEFORE UPDATE ON public.video_emergency_lock
      FOR EACH ROW
      EXECUTE FUNCTION public.set_updated_at();
  END IF;
END;
$$;

-- ============================================================================
-- 6. PUBLIC VIDEO WALL RLS
--
-- Existing videos_select_own is intentionally preserved.
-- PostgreSQL combines applicable permissive SELECT policies using OR.
-- The frontend must still filter Public Wall queries to published rows.
-- ============================================================================

ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS videos_select_published_wall
  ON public.videos;

CREATE POLICY videos_select_published_wall
  ON public.videos
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (
    stream_status = 'published'
    AND cloudflare_uid IS NOT NULL
    AND pg_catalog.length(pg_catalog.btrim(cloudflare_uid)) > 0
  );

-- Public visitors must not receive broad table-level SELECT.
-- Revoke broad PUBLIC/anon SELECT, then grant only Public Wall columns.
--
-- Existing authenticated SELECT is intentionally preserved.
-- It is required by the existing AI Studio owner workflow.

REVOKE SELECT ON TABLE public.videos
  FROM PUBLIC, anon;

GRANT SELECT (
  id,
  title,
  video_type,
  output_url,
  thumbnail_url,
  duration_seconds,
  created_at,
  category,
  featured,
  stream_status,
  cloudflare_uid,
  published_at
)
ON TABLE public.videos
TO anon;

-- ============================================================================
-- 7. EMERGENCY LOCK ADMIN RPC
--
-- IMPORTANT:
-- p_actor_id and p_session_aal are trusted only when supplied by a verified
-- Stage 2 server function. This SQL function does not independently verify
-- the caller's JWT or MFA claim.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_video_emergency_lock_admin(
  p_actor_id UUID,
  p_session_aal TEXT,
  p_is_locked BOOLEAN,
  p_reason TEXT
)
RETURNS TABLE (
  id INTEGER,
  is_locked BOOLEAN,
  updated_by UUID,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_role TEXT;

  v_result_id INTEGER;
  v_result_is_locked BOOLEAN;
  v_result_updated_by UUID;
  v_result_updated_at TIMESTAMPTZ;

  v_clean_reason TEXT;
BEGIN
  IF p_actor_id IS NULL OR p_is_locked IS NULL THEN
    RAISE EXCEPTION 'Actor ID and lock state are required';
  END IF;

  IF COALESCE(p_session_aal, '') <> 'aal2' THEN
    RAISE EXCEPTION 'MFA AAL2 session is required';
  END IF;

  v_clean_reason := pg_catalog.btrim(p_reason);

  IF v_clean_reason IS NULL
     OR pg_catalog.length(v_clean_reason) = 0
     OR pg_catalog.length(v_clean_reason) > 1000 THEN
    RAISE EXCEPTION 'A valid reason between 1 and 1000 characters is required';
  END IF;

    SELECT va.role
  INTO v_admin_role
  FROM public.video_admins AS va
  WHERE va.user_id = p_actor_id
    AND va.is_active IS TRUE;

  IF v_admin_role IS NULL THEN
    RAISE EXCEPTION 'Actor is not an active video admin';
  END IF;

  IF p_is_locked IS FALSE
     AND v_admin_role <> 'main_admin' THEN
    RAISE EXCEPTION 'Only main_admin can unlock emergency lock';
  END IF;

  UPDATE public.video_emergency_lock AS vel
  SET
    is_locked = p_is_locked,
    reason = v_clean_reason,
    updated_by = p_actor_id
  WHERE vel.id = 1
  RETURNING
    vel.id,
    vel.is_locked,
    vel.updated_by,
    vel.updated_at
  INTO
    v_result_id,
    v_result_is_locked,
    v_result_updated_by,
    v_result_updated_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Emergency lock row not found';
  END IF;

  INSERT INTO public.video_audit_logs (
    actor_type,
    actor_id,
    action,
    result,
    metadata
  )
  VALUES (
    'admin',
    p_actor_id,
    CASE
      WHEN p_is_locked THEN 'lock_emergency'
      ELSE 'unlock_emergency'
    END,
    'succeeded',
    pg_catalog.jsonb_build_object(
      'actor_role',
      v_admin_role,
      'reason',
      v_clean_reason
    )
  );

  id := v_result_id;
  is_locked := v_result_is_locked;
  updated_by := v_result_updated_by;
  updated_at := v_result_updated_at;

  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.set_video_emergency_lock_admin(
  UUID, TEXT, BOOLEAN, TEXT
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.set_video_emergency_lock_admin(
  UUID, TEXT, BOOLEAN, TEXT
)
TO service_role;

-- ============================================================================
-- 8. PUBLISH VIDEO ADMIN RPC
--
-- Requirements:
--   * Verified Stage 2 JWT and AAL2 before invocation
--   * Active allowlisted administrator
--   * Emergency lock is open
--   * Cloudflare processing/readiness verified by Stage 2
--   * Copyright confirmation explicitly supplied
--
-- Featured concurrency:
--   * Transaction-level advisory lock serializes featured publication calls.
--   * Unique partial index remains the database safety net.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.publish_video_admin(
  p_video_id UUID,
  p_actor_id UUID,
  p_session_aal TEXT,
  p_cloudflare_uid TEXT,
  p_copyright_confirmed BOOLEAN,
  p_category TEXT DEFAULT NULL,
  p_featured BOOLEAN DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  stream_status TEXT,
  published_by UUID,
  published_at TIMESTAMPTZ,
  featured BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_locked BOOLEAN;
  v_admin_role TEXT;
  v_featured BOOLEAN;

  v_clean_uid TEXT;
  v_clean_category TEXT;

  v_result_id UUID;
  v_result_stream_status TEXT;
  v_result_published_by UUID;
  v_result_published_at TIMESTAMPTZ;
BEGIN
  IF p_video_id IS NULL OR p_actor_id IS NULL THEN
    RAISE EXCEPTION 'Video ID and actor ID are required';
  END IF;

  v_clean_uid := pg_catalog.btrim(p_cloudflare_uid);

  IF v_clean_uid IS NULL
     OR pg_catalog.length(v_clean_uid) = 0
     OR pg_catalog.length(v_clean_uid) > 255 THEN
    RAISE EXCEPTION 'A valid Cloudflare UID is required';
  END IF;

  IF COALESCE(p_session_aal, '') <> 'aal2' THEN
    RAISE EXCEPTION 'MFA AAL2 session is required';
  END IF;

  IF p_copyright_confirmed IS NOT TRUE THEN
    RAISE EXCEPTION 'Copyright confirmation is required';
  END IF;

  IF p_category IS NOT NULL
     AND (
       pg_catalog.length(pg_catalog.btrim(p_category)) = 0
       OR pg_catalog.length(pg_catalog.btrim(p_category)) > 100
     ) THEN
    RAISE EXCEPTION 'Category must be between 1 and 100 characters';
  END IF;

  v_clean_category := NULLIF(
    pg_catalog.btrim(p_category),
    ''
  );

  -- Serialize all publish operations to prevent featured-video races.
  -- Every server-side path that changes featured state must use this lock.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(
      'niyigena_featured_video_lock'
    )::bigint
  );

  -- Prevent emergency lock state changing during this publication transaction.
  SELECT vel.is_locked
  INTO v_locked
  FROM public.video_emergency_lock AS vel
  WHERE vel.id = 1
  FOR SHARE;  

  IF NOT FOUND OR v_locked IS DISTINCT FROM FALSE THEN
    RAISE EXCEPTION 'Emergency lock is active or unavailable';
  END IF;

  SELECT va.role
  INTO v_admin_role
  FROM public.video_admins AS va
  WHERE va.user_id = p_actor_id
    AND va.is_active IS TRUE;

  IF v_admin_role IS NULL THEN
    RAISE EXCEPTION 'Actor is not an active video admin';
  END IF;

  -- Remove the previous featured flag only after acquiring the lock.
  IF p_featured IS TRUE THEN
    UPDATE public.videos AS existing_video
    SET featured = FALSE
    WHERE existing_video.featured IS TRUE
      AND existing_video.id <> p_video_id;
  END IF;

  UPDATE public.videos AS v
  SET
    cloudflare_uid = v_clean_uid,

    copyright_confirmed = TRUE,

    copyright_confirmed_at =
      COALESCE(
        v.copyright_confirmed_at,
        pg_catalog.now()
      ),

    category = COALESCE(
      v_clean_category,
      v.category
    ),

    featured = COALESCE(
      p_featured,
      v.featured
    ),

    stream_status = 'published',

    published_by = p_actor_id,

    published_at =
      COALESCE(
        v.published_at,
        pg_catalog.now()
      )

  WHERE v.id = p_video_id

    AND (
      v.cloudflare_uid IS NULL
      OR v.cloudflare_uid = v_clean_uid
    )

    AND v.stream_status IN (
      'draft',
      'uploading',
      'processing',
      'ready',
      'hidden'
    )

  RETURNING
    v.id,
    v.stream_status,
    v.published_by,
    v.published_at,
    v.featured

  INTO
    v_result_id,
    v_result_stream_status,
    v_result_published_by,
    v_result_published_at,
    v_featured;

   IF NOT FOUND THEN
    RAISE EXCEPTION
      'Video missing, Cloudflare UID mismatch, or lifecycle state invalid';
  END IF;

  INSERT INTO public.video_audit_logs (
    actor_type,
    actor_id,
    action,
    result,
    video_id,
    cloudflare_uid,
    metadata
  )
  VALUES (
    'admin',
    p_actor_id,
    'publish_video',
    'succeeded',
    v_result_id,
    v_clean_uid,
    pg_catalog.jsonb_build_object(
      'actor_role',
      v_admin_role,
      'featured',
      v_featured,
      'category',
      v_clean_category
    )
  );

  id := v_result_id;
  stream_status := v_result_stream_status;
  published_by := v_result_published_by;
  published_at := v_result_published_at;
  featured := v_featured;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
)
TO service_role;

-- ============================================================================
-- 9. FINAL TRANSACTION COMMIT
-- ============================================================================
COMMIT;

-- ============================================================================
-- END OF STAGE 1 DATABASE FOUNDATION
-- REVIEW ONLY — DO NOT RUN IN PRODUCTION
-- ============================================================================
