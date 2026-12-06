// Parse the API URL once, at startup. A missing or bad value stops the app early.
function parseApiUrl(raw) {
  if (typeof raw !== "string" || raw === "") {
    throw new Error("VITE_API_URL is missing. See UI/.env.development.");
  }
  const url = new URL(raw);
  if (url.origin !== raw) {
    throw new Error(`VITE_API_URL must be an origin with no path or trailing slash: ${raw}`);
  }
  return raw;
}

export const API_URL = parseApiUrl(import.meta.env.VITE_API_URL);
