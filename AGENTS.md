<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Platform Admin vs. Tenant Separation Rules

- **Route group:** Platform admin lives in `src/app/(platform)/platform/**` with its own layout and `PlatformGuard` (no tenant nav/providers).
- **API client:** Use `platformApiClient` (`src/lib/platform-api-client.ts`), `endpoints.platform.*`, and `queryKeys.platform.*` — never mix with tenant `apiClient`.
- **Host gating:** `src/proxy.ts` enforces server-only `PLATFORM_HOSTS` (404 on other hosts).
- **PWA / Serwist:** `src/app/sw.ts` excludes `/platform/*` from precache and keeps a `NetworkOnly` rule first.
- **No storage of secrets:** Keep login tickets, TOTP secrets, and backup codes in memory only (`gcTime: 0`).
