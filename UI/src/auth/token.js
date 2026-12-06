const STORAGE_KEY = "cloud-campus-admin-token";

// Returns the expiry (seconds since epoch) of a token, or null if the token has no valid expiry.
export function readExpiry(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(base64));
    return Number.isInteger(claims.exp) ? claims.exp : null;
  } catch {
    return null;
  }
}

function isFresh(token) {
  const exp = readExpiry(token);
  return exp !== null && exp * 1000 > Date.now();
}

// A stored token is used only while it is fresh. The server still checks it on every write.
export function loadToken() {
  const token = sessionStorage.getItem(STORAGE_KEY);
  return token !== null && isFresh(token) ? token : null;
}

export function saveToken(token) {
  sessionStorage.setItem(STORAGE_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(STORAGE_KEY);
}
