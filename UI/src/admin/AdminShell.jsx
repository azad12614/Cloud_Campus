import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import { ENTITIES, ENTITY_SLUGS } from "./entities/entities.js";

function linkClass({ isActive }) {
  return `d-btn d-btn-sm d-btn-block justify-start ${isActive ? "d-btn-active" : "d-btn-ghost"}`;
}

// The frame for every signed-in admin page: sidebar and content.
function AdminShell() {
  const { signOut } = useAuth();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <nav
        aria-label="Admin"
        className="flex flex-row flex-wrap content-start gap-2 border-b border-gray-light p-4 md:sticky md:top-0 md:w-56 md:flex-col md:flex-nowrap md:self-start md:border-b-0 md:border-r"
      >
        <NavLink to="/admin" end className={linkClass}>
          Dashboard
        </NavLink>
        {ENTITY_SLUGS.map((slug) => (
          <NavLink key={slug} to={`/admin/${slug}`} className={linkClass}>
            {ENTITIES[slug].plural}
          </NavLink>
        ))}
        <NavLink to="/" className="d-btn d-btn-sm d-btn-ghost d-btn-block justify-start md:mt-4">
          View site
        </NavLink>
        <button type="button" className="d-btn d-btn-sm d-btn-outline d-btn-block" onClick={signOut}>
          Sign out
        </button>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminShell;
