// src/utils/platform-hosts.ts
// Server-only host lists for the platform-admin area (read by src/proxy.ts).
//
//   PLATFORM_HOSTS       hosts allowed to serve /platform/* (required to use
//                        the admin area), e.g. "localhost:3000" or "admin.odoline.app"
//   PLATFORM_ONLY_HOSTS  optional; hosts that serve ONLY /platform — any other
//                        page redirects to /platform (e.g. "admin.odoline.app")
//
// Entries are "host" or "host:port", comma-separated, compared case-insensitively
// against the request's Host header. Deliberately FAIL-CLOSED instead of throwing:
// proxy.ts runs on every request, so a typo must never take the tenant site down —
// a missing/invalid value just means /platform is a 404 on that host (and is logged).

const LABEL = /^[a-z0-9-]{1,63}$/;
const PORT = /^\d{1,5}$/;

/** "host" or "host:port" — DNS labels only (no scheme, path, or IPv6). */
function isValidHostEntry(entry: string): boolean {
  const [hostname, port, ...rest] = entry.split(":");
  if (rest.length > 0 || !hostname) return false;
  if (port !== undefined && (!PORT.test(port) || Number(port) > 65535)) return false;
  return hostname
    .split(".")
    .every((label) => LABEL.test(label) && !label.startsWith("-") && !label.endsWith("-"));
}

export interface HostList {
  hosts: ReadonlySet<string>;
  invalid: string[];
}

export function parseHostList(raw: string | undefined): HostList {
  const hosts = new Set<string>();
  const invalid: string[] = [];
  for (const part of (raw ?? "").split(",")) {
    const entry = part.trim().toLowerCase();
    if (!entry) continue;
    if (isValidHostEntry(entry)) hosts.add(entry);
    else invalid.push(entry);
  }
  return { hosts, invalid };
}

function load(name: string, raw: string | undefined, required: boolean): ReadonlySet<string> {
  const { hosts, invalid } = parseHostList(raw);
  if (invalid.length > 0) {
    // Server-side config error — must be visible in the server log.
    // eslint-disable-next-line no-console
    console.error(
      `[platform] Ignoring invalid ${name} entr${invalid.length === 1 ? "y" : "ies"}: ${invalid.join(", ")} ` +
        `— use "host" or "host:port", comma-separated (no scheme or path).`
    );
  }
  if (required && hosts.size === 0) {
    // eslint-disable-next-line no-console
    console.error(`[platform] ${name} is not set — /platform is disabled (404) on every host.`);
  }
  return hosts;
}

/** Parsed once per server process. */
export const platformHostConfig = (() => {
  const platformOnlyHosts = load("PLATFORM_ONLY_HOSTS", process.env.PLATFORM_ONLY_HOSTS, false);
  const platformHosts = new Set(load("PLATFORM_HOSTS", process.env.PLATFORM_HOSTS, true));
  // An admin-only host must be able to serve /platform, or it would redirect
  // every page to a 404.
  for (const host of platformOnlyHosts) platformHosts.add(host);
  return { platformHosts: platformHosts as ReadonlySet<string>, platformOnlyHosts };
})();
