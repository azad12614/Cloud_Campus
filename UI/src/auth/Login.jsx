import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import gridUrl from "../assets/grid.svg";
import logo from "../assets/Cloud_Campus.png";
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
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#022e3c] p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1]"
        style={{ backgroundImage: `url("${gridUrl}")`, backgroundSize: "cover" }}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-brand-accent/20 bg-[#0b1c24]/80 p-8 shadow-[0_0_12px_rgba(2,169,247,0.12)]">
        <div className="mb-4 flex justify-center">
          <img src={logo} alt="Cloud Campus" className="h-16 w-auto" />
        </div>
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-brand-accent">
          Cloud Campus
        </p>
        <h1 className="mb-6 text-center text-4xl font-bold uppercase tracking-[0.2em] text-white [font-family:var(--font-ibm)]">
          Login
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Decoy: this value is never read or sent. The server checks the password only. */}
          <label htmlFor="admin-email" className="text-sm font-medium text-slate-200">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            className="w-full rounded-md border border-white/20 bg-brand-ink px-3 py-2 text-white outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/40"
            autoComplete="username"
          />
          <label htmlFor="admin-password" className="text-sm font-medium text-slate-200">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            className="w-full rounded-md border border-white/20 bg-brand-ink px-3 py-2 text-white outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/40"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          {error !== null && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-brand px-4 py-2.5 font-bold text-[#1a1a1a] transition duration-200 hover:-translate-y-0.5 hover:bg-[#38bdf8] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isBusy}
          >
            {isBusy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Login;
