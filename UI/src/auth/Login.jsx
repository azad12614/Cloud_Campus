import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth.js";

const MESSAGES = {
  "wrong-password": "Wrong password.",
  "too-many-attempts": "Too many wrong attempts. Try again in 15 minutes.",
  error: "Could not reach the server. Try again.",
};

function Login() {
  const { isSignedIn, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  const destination =
    typeof location.state?.from === "string" && location.state.from.startsWith("/admin")
      ? location.state.from
      : "/admin";

  if (isSignedIn) return <Navigate to={destination} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setIsBusy(true);
    setError(null);
    const result = await signIn(password);
    setIsBusy(false);
    if (result === "ok") {
      navigate(destination, { replace: true });
    } else {
      setPassword("");
      setError(MESSAGES[result]);
    }
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-2xl">Admin sign in</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          type="password"
          className="d-input d-input-bordered"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
        {error !== null && (
          <p role="alert" className="text-orange">
            {error}
          </p>
        )}
        <button type="submit" className="d-btn d-btn-primary" disabled={isBusy}>
          {isBusy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}

export default Login;
