---
name: role-gate-check
description: Audit RBAC consistency between the frontend and backend for a given page or API resource in P-AI Academy — does ProtectedRoute's roles list match the backend's require_roles(...) on every endpoint that page actually calls? Use when adding or changing a protected page/route, adding a new backend endpoint, or when asked to review/check role gating, access control, or permissions.
---

# Role-gate check — P-AI Academy

The frontend and backend each decide access independently and must be
checked separately — **they are not the same trust boundary** (see
CLAUDE.md "Cross-cutting"). The frontend trusts the JWT role claim
as-is (decoded client-side in `AuthContext.jsx`, no server round-trip)
purely for UI gating. The backend re-derives `User`/role from the DB
on every request in `get_current_user` and enforces access itself via
`require_roles(...)`. A mismatch means either:

- the UI hides a working, more-permissive API (dead-end UX), or
- the UI shows a control that the API will 403 on (broken UX), or
- the UI is *more* permissive than the API actually requires, masking
  a bug if someone later loosens the backend without re-checking the
  frontend gate.

## What to check

1. **Find the page's route gate.** In `frontend/src/App.jsx`, find the
   `<Route>` for the page. If wrapped in `<ProtectedRoute roles={[...]}>`,
   note the role list. If not wrapped, the page is public — confirm
   that's intentional before treating it as a gap.

2. **Find every backend call the page makes.** Grep the page component
   (and anything it imports, e.g. hooks) for calls through
   `src/api/client.js` (never raw `axios`/`fetch` — if you find one,
   that's a separate bug per CLAUDE.md). List every endpoint path hit.

3. **Find each endpoint's backend gate.** For each path, locate the
   matching router in `backend/app/routers/` and read its
   `Depends(require_roles("...", "..."))` (or `Depends(get_current_user)`
   with no role check — authenticated-only, not role-gated; or no auth
   dependency at all — fully public).

4. **Compare.**
   - Frontend role list should be a **subset or equal** to the
     intersection of role requirements across all endpoints the page
     calls — i.e. the UI shouldn't let a role in that any call on the
     page will 403 for.
   - If the backend is stricter than the frontend gate, that's a real
     bug: a user can reach the page and see a broken/403ing feature.
   - If the frontend is stricter than the backend needs, flag it but
     treat as lower severity (UX-only, not a security hole) — unless
     it was clearly meant to match and drifted.
   - Role hierarchy is `SuperAdmin > Admin > User`, but `require_roles`
     does **exact name matching only** — it does not treat `SuperAdmin`
     as implicitly satisfying an `Admin`-only check, so both names must
     be listed explicitly wherever "Admin and up" is intended. Flag any
     `require_roles("Admin")` that was clearly meant to also allow
     `SuperAdmin` but omits it.

5. **Check for orphaned gates.** Any `require_roles(...)` dependency
   that no frontend call actually reaches (e.g. only reachable by
   direct API call, Swagger, or a future page) isn't a bug by itself,
   but worth noting — it means the backend is the sole enforcement
   point and the frontend gate list can't be used as documentation
   for who can use that endpoint.

## Known gates as of last check (verify, don't trust — re-grep)

- `/dashboard` → `ProtectedRoute roles={["Admin", "SuperAdmin"]}` in
  `frontend/src/App.jsx`.
- `batches.py`, `courses.py` (both routes), `enrollments.py`,
  `memberships.py` (both routes) → all gated
  `require_roles("Admin", "SuperAdmin")`.
- `auth.py` register/login are public by design (pre-auth).

Treat this list as a historical snapshot, not ground truth — grep
`require_roles` under `backend/app/routers/` and `roles={` under
`frontend/src` fresh each time, since new routers/pages may have been
added since.

## Report format

For each page/resource checked, report:
- Page route + its frontend role gate (or "public"/"none").
- Each endpoint it calls + that endpoint's backend role gate.
- Verdict: **match**, **frontend too loose** (bug), **frontend too
  strict** (UX gap), or **backend ungated / public** (flag if that
  looks unintentional given the data it returns).

Do not edit files unless explicitly asked to fix a specific mismatch —
default to reporting findings.
