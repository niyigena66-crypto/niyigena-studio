-- ============================================================================
-- NIYIGENA STUDIO
-- STAGE 1 — VIDEO AUDIT + PUBLISH RPC FOUNDATION
-- CANDIDATE ONLY — REVIEW REQUIRED — DO NOT RUN IN PRODUCTION
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. ADMIN ALLOWLIST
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
-- 2. SINGLE-ROW EMERGENCY LOCK
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.video_emergency_lock (
  id INTEGER PRIMARY KEY DEFAULT 1
    CHECK (id = 1),

  is_locked BOOLEAN NOT NULL DEFAULT TRUE,

  reason TEXT,

  updated_by UUID
    REFERENCES public.video_admins(user_id) ON DELETE RESTRICT,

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
  FROM PUBLIC, anon, authenticated;

GRANT SELECT, UPDATE ON TABLE public.video_emergency_lock
  TO service_role;


-- ============================================================================
-- 3. VIDEO AUDIT LOGS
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
-- 4. PUBLISH VIDEO ADMIN RPC
-- Backend must verify the real Supabase JWT, admin identity and AAL2
-- before invoking this service_role-only function.
-- Cloudflare readiness must be verified server-side before this RPC.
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
BEGIN

  -- Validate required identifiers and inputs.

  IF p_video_id IS NULL OR p_actor_id IS NULL THEN
    RAISE EXCEPTION 'Video ID and actor ID are required';
  END IF;

  IF p_cloudflare_uid IS NULL
     OR pg_catalog.length(pg_catalog.btrim(p_cloudflare_uid)) = 0 THEN
    RAISE EXCEPTION 'A valid Cloudflare UID is required';
  END IF;

  IF COALESCE(p_session_aal, '') <> 'aal2' THEN
    RAISE EXCEPTION 'MFA AAL2 session is required to publish';
  END IF;

  IF p_copyright_confirmed IS NOT TRUE THEN
    RAISE EXCEPTION 'Copyright confirmation is required to publish';
  END IF;


  -- Emergency lock: fail closed.

  SELECT vel.is_locked
  INTO v_locked
  FROM public.video_emergency_lock AS vel
  WHERE vel.id = 1
  FOR UPDATE;

  IF NOT FOUND OR v_locked IS DISTINCT FROM FALSE THEN
    RAISE EXCEPTION
      'Emergency access lock is active or unavailable; publish denied';
  END IF;


  -- Verify active admin.

  SELECT EXISTS (
    SELECT 1
    FROM public.video_admins AS va
    WHERE va.user_id = p_actor_id
      AND va.is_active = TRUE
  )
  INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Actor is not an active video admin';
  END IF;


  -- Update eligible video.
  -- Do not mark Cloudflare ready based on UID alone.
  -- Preserve the existing AI Studio status column.

  UPDATE public.videos AS v
  SET
    cloudflare_uid = pg_catalog.btrim(p_cloudflare_uid),

    copyright_confirmed = TRUE,

    copyright_confirmed_at = COALESCE(
      v.copyright_confirmed_at,
      pg_catalog.now()
    ),

    category = COALESCE(p_category, v.category),

    featured = COALESCE(p_featured, v.featured),

    stream_status = 'published',

    published_by = p_actor_id,

    published_at = pg_catalog.now()

  WHERE v.id = p_video_id

    AND (
      v.cloudflare_uid IS NULL
      OR v.cloudflare_uid = pg_catalog.btrim(p_cloudflare_uid)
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
    id,
    stream_status,
    published_by,
    published_at,
    v_featured;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Video not found, Cloudflare UID mismatch, or lifecycle state does not permit publishing';
  END IF;


  -- Record successful publication atomically.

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
    'server',
    p_actor_id,
    'publish_video',
    'succeeded',
    p_video_id,
    pg_catalog.btrim(p_cloudflare_uid),
    pg_catalog.jsonb_build_object(
      'featured', v_featured,
      'session_aal', p_session_aal
    )
  );

  RETURN NEXT;

END;
$$;


-- ============================================================================
-- 5. ZERO-TRUST RPC EXECUTE BOUNDARY
-- ============================================================================

REVOKE ALL ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.publish_video_admin(
  UUID, UUID, TEXT, TEXT, BOOLEAN, TEXT, BOOLEAN
)
TO service_role;


COMMIT;

-- ============================================================================
-- END OF CANDIDATE SECTION
-- ============================================================================

