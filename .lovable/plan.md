## ClassPulse — Rebuild as TanStack Start + Lovable Cloud

Replace the static `public/classpulse/` prototype with a real, role-gated web app. Keep the existing visual design (colors, typography, layout, iconography) — port it into React components. Preserve the prototype under `/prototype/*` for reference until the new app is verified, then delete it.

### Stack decisions
- TanStack Start (already scaffolded) + TanStack Query
- Lovable Cloud (Supabase) for auth, DB, RLS
- Email/password auth + Google sign-in (defaults)
- Roles stored in a dedicated `user_roles` table with `has_role()` security-definer function (no roles on profiles — prevents privilege escalation)
- Settings persisted to DB per user (source of truth) + hydrated into a React context so changes reflect app-wide immediately
- Notifications: in-app toasts + browser Notification API (scheduled client-side against the DB timetable, since we're web not RN); "notify on timetable change" via Supabase Realtime

### Database (Lovable Cloud migrations)

```text
profiles           (id=auth.users.id, full_name, email, created_at)
user_roles         (id, user_id → auth.users, role app_role enum)
                   app_role = 'admin' | 'teacher'
school_days        (id, day_of_week 0-6, is_active)
timetable_periods  (id, day_of_week, kind: 'lesson'|'break'|'lunch',
                    label, subject, room, start_time, end_time,
                    teacher_id nullable, updated_at)
missed_lessons     (id, teacher_id, period_id, date, reason, created_at)
user_settings      (user_id PK, notif_10min bool, notif_5min bool,
                    fullscreen_alarm bool, email_digest bool,
                    dark_mode bool, language, timezone, updated_at)
```

RLS + GRANTs for every table. Policies:
- `profiles`: user reads/updates own row; admin reads all
- `user_roles`: authenticated select own; admin manages all
- `timetable_periods`, `school_days`: authenticated SELECT; admin INSERT/UPDATE/DELETE
- `missed_lessons`: teacher INSERT/SELECT own; admin SELECT all
- `user_settings`: user SELECT/UPSERT own row
- Trigger: on `auth.users` insert → create `profiles` row + default `user_roles` row = 'teacher' + default `user_settings` row

Admin bootstrap: server function `promoteToAdmin` gated by a one-time env secret (first admin), then subsequent promotions via admin UI.

### Routes

```text
src/routes/
  __root.tsx                        (providers, auth listener, head metadata)
  index.tsx                         (redirects to /dashboard or /auth)
  auth.tsx                          (login: email/pw + Google + "Create Account" link)
  register.tsx                      (full name / email / password / confirm)
  admin-auth.tsx                    (separate admin login — same creds, but blocks non-admins with clear message)
  _authenticated/
    route.tsx                       (integration-managed gate → /auth)
    dashboard.tsx                   (teacher home)
    timetable.tsx                   (today + week view, read-only)
    notifications.tsx
    missed-lessons.tsx              (report + history)
    lesson-history.tsx
    profile.tsx
    settings.tsx
    _admin/
      route.tsx                     (extra gate: requires has_role('admin'), else redirect /dashboard)
      index.tsx                     (admin dashboard)
      teachers.tsx                  (user + teacher management, role assignment)
      school.tsx                    (school info)
      timetable-manager.tsx         (CRUD: days, periods, breaks, lunch, times)
      statistics.tsx
      reports.tsx
      ai-insights.tsx
      analytics.tsx
      settings.tsx                  (admin/system settings)
```

Every route file gets its own `head()` metadata. Public shareable route is only `/` + `/auth` (home has a real title/description/OG). No og:image unless we later generate one.

### Access control (defense in depth)
1. `_authenticated/route.tsx` — integration-managed session gate
2. `_admin/route.tsx` — `beforeLoad` calls `getMyRole` server fn; if not admin → `redirect({ to: '/dashboard' })`
3. Every admin server fn uses `requireSupabaseAuth` + `has_role(userId, 'admin')` check inside handler; throws 403 otherwise
4. RLS policies on write-restricted tables enforce admin at the DB layer

Teacher UI never renders admin nav items. Admin nav items only appear when `useMyRole()` returns 'admin'.

### Settings that actually apply
- `SettingsContext` wraps `_authenticated`
- `useSettings()` hook returns live values, `updateSettings(patch)` server fn upserts and invalidates query
- Dark mode toggles `<html class="dark">`; language sets `<html lang>`; toggles feed the notification scheduler
- No `localStorage` for settings — DB is source of truth, TanStack Query caches. Non-critical (dark-mode flash prevention) uses a small pre-hydration `localStorage` mirror

### Notifications
- `useNotificationScheduler()` (client) reads today's periods for the logged-in teacher, uses `setTimeout`s for 10-min and 5-min reminders + start-of-day summary + fullscreen alarm (respects settings toggles)
- Requests `Notification.permission` on first login
- Supabase Realtime subscription on `timetable_periods` → invalidate query + toast "Timetable updated"
- Cancelled/rescheduled: admin sets a `status` field on a period (`scheduled|cancelled|rescheduled`) → realtime pushes toast

### Design port
- Copy `public/classpulse/css/style.css` tokens into `src/styles.css` as semantic Tailwind v4 `@theme` variables (primary/gradient/success/warn/danger, surface, radii, shadows)
- Font: Plus Jakarta Sans (headings) + Inter (body) via `<link>` in root head
- Icons: Font Awesome via CDN link (keeps prototype look) — no per-icon npm install
- Reusable components: `<AppShell>` (sidebar + topbar), `<StatCard>`, `<Ring>`, `<Toast>`, `<Chip>`, `<Modal>`, `<Table>`
- Sidebar filters items by role

### Deliverables checklist
- [ ] Enable Lovable Cloud
- [ ] Migration 1: enums, tables, GRANTs, RLS, `has_role`, signup trigger
- [ ] `configure_social_auth` for Google
- [ ] Auth pages (login, register, admin-auth) + `/reset-password`
- [ ] All routes above with `head()` metadata
- [ ] Server fns: `getMyRole`, `updateSettings`, `getMySettings`, `listPeriods`, `upsertPeriod`, `deletePeriod`, `listSchoolDays`, `upsertSchoolDay`, `reportMissedLesson`, `listTeachers`, `assignRole`
- [ ] `SettingsContext` + dark-mode class toggle
- [ ] Notification scheduler + realtime timetable subscription
- [ ] Port design tokens + shell UI
- [ ] Delete `public/classpulse/` and `/prototype/*` route once verified
- [ ] Verify build, run Playwright smoke: register → login → teacher dashboard shows no admin links → admin promotion → admin can CRUD timetable → teacher sees update via realtime → settings toggle persists across reload

### Notes / risks
- Web browser notifications only fire when the tab is open. True background push would need a service worker + push subscription — out of scope for this pass; call it out to user.
- "Prevent duplicate email registration" is handled by Supabase Auth automatically.
- First admin: I'll add a `PROMOTE_ADMIN_SECRET` env + a server fn `claimAdmin({ secret, email })` you can call once from the browser console with the secret. Simpler than shipping a bootstrap UI.

This is a large multi-turn build. I'll execute it in this order: Cloud + migrations → auth pages → shell + settings context → teacher pages → admin gate + timetable manager → other admin pages → notifications + realtime → polish + verify.