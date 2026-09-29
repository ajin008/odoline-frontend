import { defaultCache } from "@serwist/next/worker";
import { NetworkOnly, Serwist } from "serwist";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

// Exclude S3 / AWS origins from Serwist runtime caching so the Service Worker
// never intercepts cross-origin S3 fetches (preventing opaque response errors).
const customRuntimeCaching = defaultCache.map((entry) => {
  if (entry.matcher instanceof RegExp) {
    const originalRegExp = entry.matcher;
    return {
      ...entry,
      matcher: ({ url }: { url: URL }) => {
        if (
          url.hostname.includes("amazonaws.com") ||
          url.hostname.includes("s3")
        ) {
          return false;
        }
        return originalRegExp.test(url.href) || originalRegExp.test(url.pathname);
      },
    };
  }
  if (typeof entry.matcher === "function") {
    const originalMatcher = entry.matcher;
    return {
      ...entry,
      matcher: (options: { url?: URL }) => {
        if (
          options.url?.hostname?.includes("amazonaws.com") ||
          options.url?.hostname?.includes("s3")
        ) {
          return false;
        }
        return originalMatcher(options as Parameters<typeof originalMatcher>[0]);
      },
    };
  }
  return entry;
});

// Platform admin (/platform/*) is NEVER cached — neither the pages/RSC
// payloads on this origin nor the platform API on the backend origin
// (e.g. :5001/platform/auth/totp/setup returns the authenticator secret).
// Checked by pathname so it covers same-origin and cross-origin requests.
// Must come FIRST: Serwist uses the first matching rule.
const isPlatformPath = (url: URL) =>
  url.pathname === "/platform" || url.pathname.startsWith("/platform/");

const platformNetworkOnly: RuntimeCaching = {
  matcher: ({ url }) => isPlatformPath(url),
  handler: new NetworkOnly(),
};

const precacheEntries = self.__SW_MANIFEST?.filter((entry) => {
  const url = typeof entry === "string" ? entry : entry.url;
  // Manifest URLs are relative ("icons/x.png"); normalise to one leading slash.
  return !`/${url.replace(/^\/+/, "")}`.startsWith("/platform");
});

const serwist = new Serwist({
  precacheEntries,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [platformNetworkOnly, ...customRuntimeCaching],
});

serwist.addEventListeners();
