const rawEnv = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
};

function validateEnv(env: typeof rawEnv) {
  const missing: string[] = [];

  if (!env.apiUrl) missing.push("NEXT_PUBLIC_API_URL");

  if (missing.length > 0) {
    throw new Error(
      ` Missing required environment variable(s): ${missing.join(", ")}. ` +
        `Check your .env.local file.`
    );
  }

  const apiUrl = env.apiUrl as string;

  // Platform-admin API lives on the SAME backend origin, outside /api/v1:
  //   NEXT_PUBLIC_API_URL = http://localhost:5001/api/v1 → http://localhost:5001/platform
  let platformApiUrl: string;
  try {
    platformApiUrl = `${new URL(apiUrl).origin}/platform`;
  } catch {
    throw new Error(
      ` NEXT_PUBLIC_API_URL must be an absolute URL (e.g. http://localhost:5001/api/v1). ` +
        `Check your .env.local file.`
    );
  }

  // After the check, we KNOW these are defined — assert the clean type.
  return {
    apiUrl,
    platformApiUrl,
  };
}

export const env = validateEnv(rawEnv);
