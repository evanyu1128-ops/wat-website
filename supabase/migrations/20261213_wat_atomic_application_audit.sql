BEGIN;

CREATE TABLE IF NOT EXISTS public.wat_application_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_type TEXT NOT NULL
        CHECK (application_type IN ('LOAN', 'TRADE_IN')),
    application_id UUID NOT NULL,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    actor_id UUID NOT NULL,
    event_key TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS
    wat_application_audit_application_idx
ON public.wat_application_audit (
    application_type,
    application_id,
    created_at DESC
);

ALTER TABLE public.wat_application_audit
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wat_application_audit
FROM PUBLIC, anon;

GRANT SELECT, INSERT
ON public.wat_application_audit
TO authenticated;

DROP POLICY IF EXISTS wat_application_audit_owner_select
ON public.wat_application_audit;

CREATE POLICY wat_application_audit_owner_select
ON public.wat_application_audit
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.wat_admin_users a
        WHERE a.user_id = (SELECT auth.uid())
          AND a.role = 'OWNER'
          AND a.active = true
    )
);

DROP POLICY IF EXISTS wat_application_audit_owner_insert
ON public.wat_application_audit;

CREATE POLICY wat_application_audit_owner_insert
ON public.wat_application_audit
FOR INSERT
TO authenticated
WITH CHECK (
    actor_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.wat_admin_users a
        WHERE a.user_id = (SELECT auth.uid())
          AND a.role = 'OWNER'
          AND a.active = true
    )
);

COMMIT;
