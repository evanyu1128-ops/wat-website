BEGIN;

CREATE TABLE IF NOT EXISTS public.wat_test_drive_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle TEXT NOT NULL,
    preferred_date DATE NOT NULL,

    identity_type TEXT NOT NULL
        CHECK (identity_type IN ('MYKAD','PASSPORT')),

    identity_last4 TEXT NOT NULL
        CHECK (identity_last4 ~ '^[A-Z0-9]{4}$'),

    licence_last4 TEXT NOT NULL
        CHECK (licence_last4 ~ '^[A-Z0-9]{4}$'),

    licence_class TEXT NOT NULL
        CHECK (licence_class IN ('D','DA','B','B2','OTHER')),

    licence_expiry DATE NOT NULL,

    consent_given BOOLEAN NOT NULL
        CHECK (consent_given = true),

    consent_version TEXT NOT NULL,

    consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
        CHECK (
            verification_status IN (
                'UNVERIFIED',
                'PENDING_REVIEW',
                'VERIFIED',
                'REJECTED'
            )
        ),

    application_status TEXT NOT NULL DEFAULT 'NEW'
        CHECK (
            application_status IN (
                'NEW',
                'CONFIRMED',
                'CANCELLED',
                'COMPLETED'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.wat_test_drive_applications
ENABLE ROW LEVEL SECURITY;

REVOKE ALL
ON public.wat_test_drive_applications
FROM PUBLIC, anon, authenticated;

GRANT SELECT
ON public.wat_test_drive_applications
TO authenticated;

DROP POLICY IF EXISTS wat_owner_test_drive_read
ON public.wat_test_drive_applications;

CREATE POLICY wat_owner_test_drive_read
ON public.wat_test_drive_applications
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

-- Public clients cannot directly insert or read applications.
-- Only the trusted server submission endpoint may insert.

GRANT INSERT
ON public.wat_test_drive_applications
TO service_role;

COMMIT;
