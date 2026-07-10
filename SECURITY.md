# Security Policy

## Reporting a vulnerability

If you find a security issue in this project, please report it privately
rather than opening a public issue — email the maintainer or use GitHub's
private vulnerability reporting on this repository.

## Secrets and configuration

- All secrets (`SECRET_KEY`, `DATABASE_URL`, etc.) are loaded from a local
  `.env` file via `python-decouple` and are never hardcoded in source.
  `.env` is gitignored; only `.env.example` templates are committed.
- If you rotate a credential (DB password, API key), update it in your
  deployment platform's environment variables, not in code.

## Known history: leaked database credentials

Earlier commits on this repository hardcoded a real production MySQL
connection string (including credentials) directly in
`backend/config/settings.py`. This was fixed in commit `78c7692` by moving
all secrets to environment variables loaded via `.env`.

That fix removed the credentials from the current working tree, but they
remain visible in this repository's git history, which is public. **These
credentials must be treated as compromised.** Remediation requires two
separate steps:

1. **Rotate the credential** on the database provider (Railway) — this is
   the only step that actually stops the leaked credential from working,
   and is independent of anything in this repo.
2. **Rewrite git history** (e.g. with `git filter-repo`) to strip the
   credential from all past commits, then force-push the cleaned history.
   This reduces future exposure but does not by itself invalidate a
   credential that's already been rotated.

As of this writing, step 1 has not yet been completed — treat any
credential visible in this repo's history as live until it has been
rotated.

## Authentication and authorization

- Auth uses JWT (SimpleJWT); tokens are short-lived access tokens with
  refresh rotation.
- All data access is scoped by organization (tenant) — see
  `backend/apps/organizations`. Cross-tenant data leaks are treated as
  security bugs, not just correctness bugs.
- API endpoints default to `IsAuthenticated`; list/retrieve actions must
  return explicit permission classes rather than relying on DRF's default
  fallback (an empty permissions list is treated as "no auth required").
