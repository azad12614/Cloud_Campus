import { useCallback, useEffect, useMemo, useState } from "react";
import { setUnauthorizedHandler } from "../api.js";
import { API_URL } from "../config.js";
import { AuthContext } from "./AuthContext.js";
import { clearToken, loadToken, readExpiry, saveToken } from "./token.js";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(loadToken);

  const signOut = useCallback(() => {
    clearToken();
    setToken(null);
  }, []);

  // Returns "ok", "wrong-password", "too-many-attempts", or "error".
  const signIn = useCallback(async (password) => {
    let response;
    try {
      response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
    } catch {
      return "error";
    }
    if (response.status === 401) return "wrong-password";
    if (response.status === 429) return "too-many-attempts";
    if (!response.ok) return "error";

    const body = await response.json();
    if (typeof body.token !== "string" || readExpiry(body.token) === null) return "error";
    saveToken(body.token);
    setToken(body.token);
    return "ok";
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
  }, [signOut]);

  // Sign out when the token expires, even if the page stays open.
  useEffect(() => {
    if (token === null) return undefined;
    const exp = readExpiry(token);
    if (exp === null) return undefined;
    const timer = setTimeout(signOut, Math.max(exp * 1000 - Date.now(), 0));
    return () => clearTimeout(timer);
  }, [token, signOut]);

  const value = useMemo(
    () => ({ isSignedIn: token !== null, signIn, signOut }),
    [token, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
