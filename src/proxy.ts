// src/proxy.ts — Next.js 16 request interception (formerly middleware.ts).
// Runs on the Node.js runtime before routing. Only concern: WHICH HOSTS may
// serve the platform-admin area. It does not authenticate — the /platform
// guard and the backend do that.
//
// Rules
// 1. /platform or /platform/* on a host NOT in PLATFORM_HOSTS → rendered as the
//    app's 404 (a rewrite, so the URL stays and nothing reveals /platform exists).
// 2. On a PLATFORM_ONLY_HOSTS host, page requests outside /platform → redirect
//    to /platform.
// 3. Everything else passes through untouched (tenant pages behave as before).
// Static files, /_next/*, /api/* and anything with a file extension never
// reach the rules (matcher below, plus a guard for /_next/data).
import { NextResponse, type NextRequest } from "next/server";
import { platformHostConfig } from "./utils/platform-hosts";

/** A path with no route → Next renders app/not-found.tsx with status 404. */
const NOT_FOUND_PATH = "/_platform-unavailable";

function isPlatformPath(pathname: string): boolean {
  return pathname === "/platform" || pathname.startsWith("/platform/");
}

/** "https" behind a TLS-terminating proxy (x-forwarded-proto), else the request's own. */
function requestProtocol(request: NextRequest): "http" | "https" {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded === "https" || forwarded === "http") return forwarded;
  return request.nextUrl.protocol === "https:" ? "https" : "http";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Proxy still runs for /_next/data even when the matcher excludes /_next.
  if (pathname.startsWith("/_next/")) return NextResponse.next();

  const host = (request.headers.get("host") ?? "").toLowerCase();
  const { platformHosts, platformOnlyHosts } = platformHostConfig;

  if (isPlatformPath(pathname)) {
    if (!platformHosts.has(host)) {
      return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
    }
    return NextResponse.next();
  }

  if (platformOnlyHosts.has(host) && (request.method === "GET" || request.method === "HEAD")) {
    // Build the target from the Host header, NOT request.url (which can carry
    // the server's own address, e.g. http://localhost:3000). Safe: `host` just
    // matched the trusted PLATFORM_ONLY_HOSTS list, so this can't open-redirect.
    return NextResponse.redirect(new URL("/platform", `${requestProtocol(request)}://${host}`));
  }

  return NextResponse.next();
}

export const config = {
  // Pages only: skip /_next/*, /api/*, and any path whose last segment has a
  // file extension (icons, fonts, sw.js, manifest.webmanifest, robots.txt…).
  matcher: ["/((?!_next/|api/|.*\\.[^/]+$).*)"],
};
