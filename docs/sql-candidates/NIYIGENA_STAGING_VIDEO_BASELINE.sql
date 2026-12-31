-- ============================================================
-- NIYIGENA STAGING — VIDEOS BASELINE
-- VERSION: FINAL REVIEW CANDIDATE v2
-- DATE: 30/12/2026
--
-- TARGET: niyigena-staging
-- PROJECT REF: nalmgaekitpeephgcarl
--
-- STATUS: REVIEW ONLY
-- DO NOT RUN WITHOUT EXPLICIT FOUNDER APPROVAL
--
-- Scope:
--   - Create the verified Production-core videos schema.
--   - Preserve existing Media Library objects.
--   - Preserve rls_auto_enable event trigger.
--   - Give authenticated users SELECT only.
--   - Give service_role SELECT, INSERT, UPDATE and DELETE only.
--   - Do not implement Cloudflare Stage 1 here.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 0. SAFETY PREFLIGHT
-- ------------------------------------------------------------

DO $$
BEGIN
    IF current_user <> 'postgres' THEN
        RAISE EXCEPTION
            'ABORT: execution role must be postgres.';
    END IF;
    IF NOT has_schema_privilege(current_user, 'public', 'CREATE') THEN
        RAISE EXCEPTION
            'ABORT: missing CREATE on public schema.';
    END IF;
    IF to_regclass('public.videos') IS NOT NULL THEN
        RAISE EXCEPTION
            'ABORT: public.videos already exists. Inspect it first.';
    END IF;

    IF to_regclass('auth.users') IS NULL THEN
        RAISE EXCEPTION
            'ABORT: auth.users does not exist.';
    END IF;

    IF NOT has_schema_privilege(current_user, 'auth', 'USAGE') THEN
        RAISE EXCEPTION
            'ABORT: missing USAGE on auth schema.';
    END IF;

    IF NOT has_table_privilege(
        current_user, 'auth.users', 'REFERENCES'
    ) THEN
        RAISE EXCEPTION
            'ABORT: missing REFERENCES on auth.users.';
    END IF;

    IF NOT has_function_privilege(
        current_user, 'gen_random_uuid()', 'EXECUTE'
    ) THEN
        RAISE EXCEPTION
            'ABORT: gen_random_uuid() is not executable.';
    END IF;

    IF to_regprocedure('public.set_updated_at()') IS NOT NULL THEN
        RAISE EXCEPTION
            'ABORT: public.set_updated_at() already exists.';
    END IF;
END;
$$;

-- ------------------------------------------------------------
-- 1. CREATE PUBLIC.VIDEOS
-- ------------------------------------------------------------

CREATE TABLE public.videos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),

    user_id uuid NOT NULL,

    title text NOT NULL
        DEFAULT 'Untitled Video'::text,

    prompt text,

    video_type text,

    status text NOT NULL
        DEFAULT 'queued'::text,

    output_url text,

    thumbnail_url text,

    duration_seconds integer,

    created_at timestamp with time zone NOT NULL
        DEFAULT now(),

    updated_at timestamp with time zone NOT NULL
        DEFAULT now(),

    CONSTRAINT videos_pkey
        PRIMARY KEY (id),

    CONSTRAINT videos_duration_seconds_check
        CHECK (
            duration_seconds IS NULL
            OR duration_seconds > 0
        ),

    CONSTRAINT videos_status_check
        CHECK (
            status = ANY (
                ARRAY[
                    'queued'::text,
                    'running'::text,
                    'succeeded'::text,
                    'failed'::text
                ]
            )
        ),

    CONSTRAINT videos_user_id_fkey
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 2. INDEX
-- ------------------------------------------------------------

CREATE INDEX videos_user_created_idx
    ON public.videos
    USING btree (user_id, created_at DESC);

-- ------------------------------------------------------------
-- 3. UPDATED_AT TRIGGER FUNCTION
-- ------------------------------------------------------------

CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
END;
$function$;

-- ------------------------------------------------------------
-- 4. UPDATED_AT TRIGGER
-- ------------------------------------------------------------

CREATE TRIGGER videos_updated_at
BEFORE UPDATE ON public.videos
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ------------------------------------------------------------

ALTER TABLE public.videos
    ENABLE ROW LEVEL SECURITY;

CREATE POLICY videos_select_own
ON public.videos
FOR SELECT
TO authenticated
USING (
    (SELECT auth.uid()) = user_id
);

-- ------------------------------------------------------------
-- 6. EXPLICIT TABLE PRIVILEGES
-- ------------------------------------------------------------
-- Remove direct table privileges from PUBLIC and application roles.
-- The table owner retains ownership privileges.

REVOKE ALL PRIVILEGES
ON TABLE public.videos
FROM PUBLIC, anon, authenticated, service_role;

-- Authenticated users receive SELECT only.
-- Row ownership is enforced by videos_select_own.
GRANT SELECT
ON TABLE public.videos
TO authenticated;

-- Trusted backend workflows receive explicit DML privileges only.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.videos
TO service_role;

-- anon receives no table privileges.
-- authenticated receives no INSERT, UPDATE or DELETE.
-- service_role receives no TRUNCATE, REFERENCES, TRIGGER or MAINTAIN.

-- ------------------------------------------------------------
-- 7. FUNCTION EXECUTION PRIVILEGES
-- ------------------------------------------------------------

REVOKE ALL PRIVILEGES
ON FUNCTION public.set_updated_at()
FROM PUBLIC, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- 8. REVIEW CHECKPOINT
-- ------------------------------------------------------------
-- Do not add Stage 1 Cloudflare columns here.
-- Do not modify media_assets or media_folders.
-- Do not modify rls_auto_enable or ensure_rls.
--
-- This candidate must be reviewed before execution.

COMMIT;
