import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import { ENTITIES, ENTITY_SLUGS } from "./entities/entities.js";

const LINK_BASE = "rounded-md px-3 py-2 text-sm transition-colors";

function linkClass({ isActive }) {
  return isActive
    ? `${LINK_BASE} bg-brand font-semibold text-brand-ink`
    : `${LINK_BASE} text-slate-200 hover:bg-white/10`;
}

// The frame for every signed-in admin page: dark brand sidebar and light content.
function AdminShell() {
  const { signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-4 bg-brand-navy p-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex items-center justify-between px-3 pt-1">
          <div>
            <p className="font-serif text-2xl font-semibold text-white">Cloud Campus</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">Admin</p>
          </div>
          <button
            type="button"
            className="rounded-md border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10 md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="admin-nav"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <nav
          id="admin-nav"
          aria-label="Admin"
          className={`${isMenuOpen ? "flex" : "hidden"} flex-col gap-1 md:flex md:flex-1`}
        >
          <NavLink to="/admin" end className={linkClass} onClick={closeMenu}>
            Dashboard
          </NavLink>
          {ENTITY_SLUGS.map((slug) => (
            <NavLink key={slug} to={`/admin/${slug}`} className={linkClass} onClick={closeMenu}>
              {ENTITIES[slug].plural}
            </NavLink>
          ))}
          <NavLink to="/" className={`${LINK_BASE} text-slate-300 hover:bg-white/10 md:mt-auto`}>
            View site
          </NavLink>
          <button
            type="button"
            className={`${LINK_BASE} border border-white/20 bg-transparent text-left text-slate-200 hover:bg-white/10`}
            onClick={signOut}
          >
            Sign out
          </button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminShell;
