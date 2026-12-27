
# NIYIGENA STUDIO
# Database Password Dependency Audit Report

**Date:** 27/12/2026  
**Project:** niyigena-studio  
**Supabase Project Ref:** qbhiatsisrtsfnvbchdg  
**Environment:** Production  
**Audit Type:** Read-only dependency audit  
**Branch:** netlify-api-migration  

---

## 1. Executive Summary

The purpose of this audit was to identify whether external applications, services, or integrations depend on the Supabase PostgreSQL Database Password before any password reset is considered.

The audit identified no confirmed external direct PostgreSQL client dependency in the inspected application code and configuration.

However, the available evidence does not prove that no external client or intermittent connection exists.

**Current decision: DATABASE PASSWORD RESET IS NOT APPROVED.**

Production remains on HOLD pending the required safeguards and explicit Founder approval.

## 2. Audit Scope and Findings

### 2.1 Application and Repository

The inspected application configuration showed:

- Frontend uses `@supabase/supabase-js`.
- Supabase client configuration uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- No direct PostgreSQL driver was identified in the inspected dependency configuration.
- No direct database connection implementation was identified in the inspected Netlify function.
- The inspected Netlify environment variable names were:
  - `ALLOWED_ORIGINS`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_SUPABASE_URL`

Finding: No confirmed direct PostgreSQL Database Password dependency was identified in the inspected application code.

Limitation: This does not cover every possible external service or manually configured client.

### 2.2 Database Roles and Connections

The audit inspected:

- Login-enabled database roles.
- Role memberships.
- Database and schema privileges.
- A `pg_stat_activity` connection snapshot.
- Relevant database functions and triggers.

A snapshot showed seven active sessions, including Supabase-managed services and Dashboard-related connections.

Finding: No external direct database client was positively identified in that snapshot.

Limitation: A connection snapshot cannot rule out intermittent or historical external connections.

### 2.3 Database Functions and Triggers

The inspected function bodies and triggers did not reveal an obvious custom HTTP webhook or direct external database connection mechanism.

The payment completion function updates payment and credit records. The external payment confirmation mechanism was not established by this inspection.

### 2.4 Supabase Data API

Observed configuration:

- Data API: Installed and Enabled.
- Source: Primary database.
- REST endpoint: `https://qbhiatsisrtsfnvbchdg.supabase.co/rest/v1/`
- Exposed schemas shown: `public`, `extensions`.

The Data API uses Supabase API credentials and JWT-based access mechanisms. Its presence does not itself establish a dependency on the PostgreSQL Database Password.

API exposure does not automatically mean unrestricted public access. Grants and RLS policies remain relevant.

### 2.5 Supabase Vault

Observed status:

- Vault extension: Installed.
- Secrets page: No secrets added.

Finding: No Vault-stored secrets were present at the time of inspection.

Limitation: This does not establish whether credentials are stored in other services or systems.

### 2.6 GitHub and Netlify

The inspected GitHub Actions secrets view showed no repository or environment secrets.

The inspected Netlify configuration and function code did not show a direct PostgreSQL connection.

Limitation: These findings apply only to the inspected settings and files.

### 2.7 PostgreSQL Logs

The inspected Last 60 minutes Postgres view showed five events.

Visible event codes included:

- `00000` — Successful Completion.
- `42P01` — Undefined Table.

No `28P01` event was visible in that inspected view.

Earlier log inspection also showed connection-related codes including `08009` and `08006`. Their detailed messages were not established.

These observations do not prove that authentication failures never occurred.

## 3. Risk Assessment

| Area | Finding |
|---|---|
| Frontend Supabase client | No DB password dependency identified |
| Netlify function | No direct DB connection identified |
| GitHub Actions | No secrets observed in inspected view |
| Database sessions | No external client confirmed |
| Data API | Uses API credentials/JWT |
| Vault | No secrets added |
| External services | Not conclusively ruled out |
| Historical connection failures | Not fully explained |

## 4. Decision and Restrictions

The audit does not provide sufficient evidence to approve a Database Password reset.

The following restrictions remain in force:

1. No Production Database Password reset.
2. No Production SQL execution without explicit Founder approval.
3. No Production deployment without explicit Founder approval.
4. No merging PR #3 without explicit Founder approval.
5. Stage 1 SQL remains REVIEW ONLY.
6. No changes to the existing AI Studio video lifecycle as part of this audit.

## 5. Requirements Before Any Password Reset

Before considering a reset:

- Identify and verify all external PostgreSQL clients.
- Confirm whether any third-party integration uses direct PostgreSQL credentials.
- Create a secure logical backup.
- Obtain the PostgreSQL 17-compatible backup tooling.
- Perform and verify a restore test.
- Prepare a controlled password rotation and recovery procedure.
- Obtain explicit Founder approval.

## 6. Final Conclusion

No confirmed external direct PostgreSQL Database Password dependency was identified in the inspected NIYIGENA application code and configuration.

Nevertheless, the audit cannot guarantee that no external dependency exists.

**FINAL STATUS: AUDIT FINDINGS DOCUMENTED — DATABASE PASSWORD RESET NOT APPROVED — PRODUCTION ON HOLD.**

---

**Prepared for:** NIYIGENA STUDIO  
**Document:** Database Password Dependency Audit Report  
**Review status:** Pending final verification and Founder approval
