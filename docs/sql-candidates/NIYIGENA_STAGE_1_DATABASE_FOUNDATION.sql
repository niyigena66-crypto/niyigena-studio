
-- ============================================================================
-- NIYIGENA STUDIO
-- STAGE 1 — DATABASE FOUNDATION
-- CANDIDATE ONLY — REVIEW REQUIRED — DO NOT RUN IN PRODUCTION
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. ADDITIVE VIDEO COLUMNS
-- Preserve existing AI Studio columns, especially status.
-- Preflight existing schema and data before applying.
-- ============================================================================

ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS cloudflare_uid TEXT,
  ADD COLUMN IF NOT EXISTS copyright_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS copyright_confirmed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS stream_status TEXT NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS published_by UUID,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Only one featured video.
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

GRANT SELECT ON TABLE public.video_admins TO service_role;

-- ============================================================================
-- 3. EMERGENCY LOCK — FAIL CLOSED
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_emergency_lock (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_locked BOOLEAN NOT NULL DEFAULT TRUE,
  reason TEXT,
  updated_by UUID
    REFERENCES public.video_admins(user_id) ON DELETE RESTRICT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

INSERT INTO public.video_emergency_lock (id, is_locked, reason)
VALUES (1, TRUE, 'Initial security lock')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.video_emergency_lock ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.video_emergency_lock
  FROM PUBLIC, anon, authenticated;

GRANT SELECT, UPDATE ON TABLE public.video_emergency_lock
  TO service_role;

-- ============================================================================
-- 4. AUDIT LOGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_type TEXT NOT NULL
    CHECK (actor_type IN ('server', 'admin', 'system')),
  actor_id UUID,
  action TEXT NOT NULL,
  result TEXT NOT NULL
    CHECK (result IN ('succeeded', 'failed', 'denied')),
  video_id UUID
    REFERENCES public.videos(id) ON DELETE SET NULL,
  cloudflare_uid TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

ALTER TABLE public.video_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.video_audit_logs
  FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT ON TABLE public.video_audit_logs
  TO service_role;

-- ============================================================================
-- 5. UPDATED_AT TRIGGERS
-- Requires verified public.set_updated_at() function.
-- ============================================================================

DROP TRIGGER IF EXISTS trg_video_admins_updated_at
  ON public.video_admins;

CREATE TRIGGER trg_video_admins_updated_at
  BEFORE UPDATE ON public.video_admins
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_video_emergency_lock_updated_at
  ON public.video_emergency_lock;

CREATE TRIGGER trg_video_emergency_lock_updated_at
  BEFORE UPDATE ON public.video_emergency_lock
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 6. EMERGENCY LOCK RPC
-- service_role ONLY
-- Backend must verify JWT, admin identity and AAL2.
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
  v_is_admin BOOLEAN;
BEGIN
  IF p_actor_id IS NULL OR p_is_locked IS NULL THEN
    RAISE EXCEPTION 'Actor ID and lock state are required';
  END IF;

  IF COALESCE(p_session_aal, '') <> 'aal2' THEN
    RAISE EXCEPTION 'MFA AAL2 session is required';
  END IF;

  IF p_reason IS NULL
     OR pg_catalog.length(pg_catalog.btrim(p_reason)) = 0 THEN
    RAISE EXCEPTION 'A non-empty reason is required';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.video_admins AS va
    WHERE va.user_id = p_actor_id
      AND va.is_active IS TRUE
  )
  INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Actor is not an active video admin';
  END IF;

  -- UPDATE obtains an exclusive row lock automatically.
  UPDATE public.video_emergency_lock AS vel
  SET
    is_locked = p_is_locked,
    reason = pg_catalog.btrim(p_reason),
    updated_by = p_actor_id
  WHERE vel.id = 1
  RETURNING vel.id, vel.is_locked, vel.updated_by, vel.updated_at
  INTO id, is_locked, updated_by, updated_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Emergency lock row not found';
  END IF;

  INSERT INTO public.video_audit_logs (
    actor_type, actor_id, action, result, metadata
  )
  VALUES (
    'server',
    p_actor_id,
    CASE WHEN p_is_locked THEN 'lock_emergency'
         ELSE 'unlock_emergency' END,
    'succeeded',
    pg_catalog.jsonb_build_object('reason', pg_catalog.btrim(p_reason))
  );

  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.set_video_emergency_lock_admin(
  UUID, TEXT, BOOLEAN, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.set_video_emergency_lock_admin(
  UUID, TEXT, BOOLEAN, TEXT
) TO service_role;

-- ============================================================================
-- 7. PUBLISH VIDEO RPC
-- service_role ONLY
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
  published_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_locked BOOLEAN;
  v_is_admin BOOLEAN;
  v_featured BOOLEAN;
  v_clean_uid TEXT;
  v_clean_category TEXT;
BEGIN
  IF p_video_id IS NULL OR p_actor_id IS NULL THEN
    RAISE EXCEPTION 'Video ID and actor ID are required';
  END IF;

  v_clean_uid := pg_catalog.btrim(p_cloudflare_uid);

  IF p_cloudflare_uid IS NULL
     OR pg_catalog.length(v_clean_uid) = 0 THEN
    RAISE EXCEPTION 'Valid Cloudflare UID required';
  END IF;

  IF COALESCE(p_session_aal, '') <> 'aal2' THEN
    RAISE EXCEPTION 'MFA AAL2 session required';
  END IF;

  IF p_copyright_confirmed IS NOT TRUE THEN
    RAISE EXCEPTION 'Copyright confirmation required';
  END IF;

  IF p_category IS NOT NULL
     AND pg_catalog.length(pg_catalog.btrim(p_category)) = 0 THEN
    RAISE EXCEPTION 'Category cannot be empty';
  END IF;

  v_clean_category := NULLIF(pg_catalog.btrim(p_category), '');

  -- Shared lock prevents emergency lock changing during publication.
  SELECT vel.is_locked
  INTO v_locked
  FROM public.video_emergency_lock AS vel
  WHERE vel.id = 1
  FOR SHARE;

  IF NOT FOUND OR v_locked IS DISTINCT FROM FALSE THEN
    RAISE EXCEPTION 'Emergency lock active or unavailable';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.video_admins AS va
    WHERE va.user_id = p_actor_id
      AND va.is_active IS TRUE
  )
  INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Actor is not an active video admin';
  END IF;

  -- Serialize featured-video changes.
  -- All publish operations lock the same emergency-lock row above.
  IF p_featured IS TRUE THEN
    UPDATE public.videos
    SET featured = FALSE
    WHERE featured IS TRUE
      AND id <> p_video_id;
  END IF;

  UPDATE public.videos AS v
  SET
    cloudflare_uid = v_clean_uid,
    copyright_confirmed = TRUE,
    copyright_confirmed_at =
      COALESCE(v.copyright_confirmed_at, pg_catalog.now()),
    category = COALESCE(v_clean_category, v.category),
    featured = COALESCE(p_featured, v.featured),
    stream_status = 'published',
    published_by = p_actor_id,
    published_at = pg_catalog.now()
  WHERE v.id = p_video_id
    AND (
      v.cloudflare_uid IS NULL
      OR v.cloudflare_uid = v_clean_uid
    )
    AND v.stream_status IN (
      'draft', 'uploading', 'processing', 'ready', 'hidden'
    )
  RETURNING
    v.id, v.stream_status, v.published_by,
    v.published_at, v.featured
  INTO
    id, stream_status, published_by,
    published_at, v_featured;

  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Video missing, UID mismatch, or lifecycle state invalid';
  END IF;

  INSERT INTO public.video_audit_logs (
    actor_type, actor_id, action, result,
    video_id, cloudflare_uid, metadata
  )
  VALUES (
    'server',
    p_actor_id,
    'publish_video',
    'succeeded',
    p_video_id,
    v_clean_uid,
    pg_catalog.jsonb_build_object(
      'featured', v_featured
    )
  );

  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
) TO service_role;

COMMIT;

-- ============================================================================
-- END — CANDIDATE ONLY
-- ============================================================================
