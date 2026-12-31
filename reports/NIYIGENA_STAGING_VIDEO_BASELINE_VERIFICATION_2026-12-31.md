NIYIGENA STAGING VIDEO BASELINE — VERIFICATION REPORT

Report date: 31/12/2026
Project: "niyigena-staging"
Supabase project ref: "nalmgaekitpeephgcarl"
Database: "postgres"
Execution role: "postgres"
Repository: "niyigena66-crypto/niyigena-studio"
Branch: "netlify-api-migration"
Candidate file: "docs/sql-candidates/NIYIGENA_STAGING_VIDEO_BASELINE.sql"
Candidate commit: "dbc6155" — "fix(database): finalize staging video baseline"

Verification status: 4 of 4 checkpoints PASSED.

---

1. PURPOSE

This report records the read-only verification results collected after the Staging baseline candidate "dbc6155" was executed in the Staging Supabase project.

The verification covers:

- "public.videos" table presence and structure.
- Primary key, foreign key, and expected index.
- Timestamp function and update trigger.
- Row Level Security (RLS) and owner SELECT policy.
- Table privileges for "anon", "authenticated", and "service_role".
- Function EXECUTE permissions.
- Existing RLS event trigger and function.

This report documents observed results only. It does not claim that every database object, application workflow, or security property has been tested.

2. ENVIRONMENT AND GOVERNANCE

2.1 Target environment

| Item | Verified value |
|---|---|
| Supabase project | niyigena-staging |
| Project ref | nalmgaekitpeephgcarl |
| Database | postgres |
| Execution role | postgres |
| SQL Editor | https://supabase.com/dashboard/project/nalmgaekitpeephgcarl/sql/new |

2.2 Candidate and approval scope

| Item | Value |
|---|---|
| Candidate | NIYIGENA_STAGING_VIDEO_BASELINE.sql |
| Commit | dbc6155 |
| Branch | netlify-api-migration |
| Approved scope | Staging baseline only |

The Founder approval recorded for this candidate applies to the Staging baseline only.

It does NOT authorize:

- Production SQL execution.
- Production migration.
- Merge to "main".
- PR #3 merge.
- Production deployment.
- Unrelated database changes.

2.3 Production boundary

PRODUCTION REMAINS HOLD / READ-ONLY.

No Production SQL execution, migration, merge, or deployment is authorized by this report.

3. EXECUTION EVIDENCE AND OBJECT PRESENCE

The candidate SQL was pasted into the Staging SQL Editor.

Supabase returned:

"Success. No rows returned"

This was treated as evidence that execution completed without a reported SQL error. It was not considered sufficient proof that all expected objects existed.

A separate read-only query returned:

| database_name | execution_role | videos_table | media_assets_table | media_folders_table |
|---|---|---|---|---|
| postgres | postgres | videos | media_assets | media_folders |

Finding: "public.videos" exists in Staging. The existing "public.media_assets" and "public.media_folders" tables also remain present.

4. VERIFICATION RESULTS

4.1 Checkpoint 1 — Table structure and core constraints

Result: PASS

Observed read-only query output:

| column_count | table_owner | primary_key_exists | foreign_key_exists | expected_index_exists |
|---|---|---|---|---|
| 11 | postgres | true | true | true |

What this supports:

- "public.videos" has 11 columns.
- Table owner is "postgres".
- A primary key exists.
- A foreign key exists.
- Expected index "videos_user_created_idx" exists.

Limitation: This check does not independently validate every column type, default, nullability rule, or every constraint definition.

4.2 Checkpoint 2 — Timestamp function, trigger, RLS and policy

Result: PASS

Observed read-only query output:

| function_exists | trigger_exists | rls_enabled | select_own_policy_exists |
|---|---|---|---|
| true | true | true | true |

What this supports:

- "public.set_updated_at()" exists.
- Non-internal trigger "videos_updated_at" exists on "public.videos".
- RLS is enabled on "public.videos".
- "videos_select_own" policy exists and is assigned to "authenticated", as checked by the query.

Limitation: This confirms catalog presence and queried policy attributes. It is not a live test of authenticated sessions or application row visibility.

4.3 Checkpoint 3 — Table privileges

Result: PASS

Observed read-only query output:

| anon_select | authenticated_select | authenticated_insert | authenticated_update | authenticated_delete | service_select | service_insert | service_update | service_delete | service_truncate | service_references | service_trigger |
|---|---|---|---|---|---|---|---|---|---|---|---|
| false | true | false | false | false | true | true | true | true | false | false | false |

What this supports:

- "anon" does not have effective SELECT privilege on "public.videos".
- "authenticated" has SELECT only among the checked privileges.
- "authenticated" INSERT, UPDATE and DELETE are false.
- "service_role" has SELECT, INSERT, UPDATE and DELETE.
- "service_role" TRUNCATE, REFERENCES and TRIGGER are false.

These are the effective privilege results returned by "has_table_privilege" for the named roles.

Limitation: This is not a complete audit of every role, schema privilege, default ACL, ownership path, or every possible privilege.

4.4 Checkpoint 4 — Function EXECUTE permissions and RLS event trigger

Result: PASS

Observed read-only query output:

| anon_execute | authenticated_execute | service_role_execute | ensure_rls_enabled | rls_auto_enable_exists |
|---|---|---|---|---|
| false | false | false | true | true |

What this supports:

- "anon" does not have effective EXECUTE privilege on "public.set_updated_at()".
- "authenticated" does not have effective EXECUTE privilege on "public.set_updated_at()".
- "service_role" does not have effective EXECUTE privilege on "public.set_updated_at()".
- Event trigger "ensure_rls" exists and is enabled ("evtenabled = 'O'").
- "public.rls_auto_enable()" exists.

Limitation: The event trigger was not functionally tested by creating another table during this verification.

5. CONSOLIDATED CHECKPOINT STATUS

| Checkpoint | Verification area | Result |
|---|---|---|
| 1 | Table, columns, owner, PK, FK and expected index | PASS |
| 2 | Timestamp function, trigger, RLS and owner policy | PASS |
| 3 | Table privileges | PASS |
| 4 | Function EXECUTE permissions and RLS event trigger | PASS |

OVERALL RESULT: 4 OF 4 CHECKPOINTS PASSED.

6. PRESERVED SCOPE

The baseline candidate was designed to add the core "public.videos" table and related objects while preserving the existing Media Library objects.

The verification observed that:

- "public.media_assets" remains present.
- "public.media_folders" remains present.

This report does not claim to have re-audited every Media Library policy or permission after baseline execution.

The candidate did not include the later Cloudflare Stream Stage 1 additions.

Therefore, this report does not certify:

- Cloudflare Stream integration.
- Admin publishing workflows.
- Admin upload endpoints.
- Webhooks.
- Frontend integration.

7. LIMITATIONS — NOT PROVEN BY THESE CHECKPOINTS

The four passing checkpoints do not prove all of the following:

1. Every column type, default, nullability rule, constraint and index definition matches every application requirement.
2. Real authenticated users can only see their own rows in every application and API path.
3. The service-role backend is correctly secured in deployed application code.
4. JWT validation, AAL2, admin allowlisting or future admin endpoints are implemented or tested.
5. Application CRUD flows, Netlify functions or frontend behavior work end to end.
6. All schema-level privileges, default privileges, role memberships and inherited permissions have been exhaustively audited.
7. "ensure_rls" has been functionally tested against a newly created table in this verification.
8. Production has been changed, checked or approved.

No claim beyond the recorded evidence should be inferred.

8. FINAL DETERMINATION

Based on the read-only results supplied from the Staging SQL Editor:

The four recorded verification checkpoints for Staging baseline candidate "dbc6155" PASSED.

The evidence supports that:

- The expected "public.videos" table exists with 11 columns.
- Its primary key, foreign key and expected index exist.
- The timestamp function and update trigger exist.
- RLS and the owner SELECT policy are enabled/present.
- The checked table privileges match the intended pattern.
- The checked function permissions match the expected results.
- The existing RLS event trigger is present and enabled.
- The "public.rls_auto_enable()" function exists.

This is a STAGING VERIFICATION REPORT.

It is NOT a Production approval, Production migration authorization, merge authorization, or deployment authorization.

9. GOVERNANCE AND NEXT HANDLING

- Keep this report as evidence for the Staging baseline verification.
- Do not rerun the baseline SQL merely to reproduce these checks.
- Do not run additional modifying SQL as part of this report.
- Keep Production on HOLD / READ-ONLY.
- Do not merge PR #3.
- Do not change "main" without the required Founder decision.
- Review and verify every later stage separately within its own approved scope.

---

Report prepared from: Staging SQL Editor outputs supplied during the verification conversation on 31/12/2026.

Evidence standard: Observed query outputs only. No unobserved result has been assumed.
