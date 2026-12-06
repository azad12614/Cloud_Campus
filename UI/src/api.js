import { API_URL } from "./config.js";
import { clearToken, loadToken } from "./auth/token.js";

let onUnauthorized = () => {};

// AuthProvider registers a callback so a 401 from the API signs the user out.
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Use for requests that change data. It sends the admin token.
export async function apiFetch(path, options = {}) {
  const token = loadToken();
  const headers = { ...options.headers };
  if (token !== null) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 401) {
    clearToken();
    onUnauthorized();
  }
  return response;
}
