// Parses a comma separated list of origins, such as "http://localhost:5173,https://example.com".
// Fails fast. An empty list or a value that is not a bare origin stops the API at startup.
function parseAllowedOrigins(raw) {
  const origins = (raw ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin !== "");

  if (origins.length === 0) {
    throw new Error(
      "CORS_ORIGINS is missing. Set it in API/.env, for example http://localhost:5173."
    );
  }

  for (const origin of origins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`CORS_ORIGINS has an invalid origin: ${origin}`);
    }
    if (parsed.origin !== origin) {
      throw new Error(
        `CORS_ORIGINS must hold origins only (no path, no trailing slash): ${origin}`
      );
    }
  }

  return origins;
}

module.exports = { parseAllowedOrigins };
