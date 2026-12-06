import { Link } from "react-router-dom";
import { ENTITIES, ENTITY_SLUGS } from "./entities/entities.js";

function Dashboard() {
  return (
    <section className="p-6 md:p-8">
      <h1 className="mb-1 text-3xl font-semibold text-brand-ink">Dashboard</h1>
      <p className="mb-6 text-slate-600">Manage the content shown on the public site.</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {ENTITY_SLUGS.map((slug) => (
          <li key={slug} className="rounded-lg border border-slate-200 border-t-4 border-t-brand bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-brand-ink">{ENTITIES[slug].plural}</h2>
            <div className="flex gap-2">
              <Link to={`/admin/${slug}`} className="d-btn d-btn-sm">
                Manage
              </Link>
              <Link to={`/admin/${slug}/new`} className="d-btn d-btn-primary d-btn-sm">
                Add
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Dashboard;
