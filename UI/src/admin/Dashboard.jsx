import { Link } from "react-router-dom";
import { ENTITIES, ENTITY_SLUGS } from "./entities/entities.js";

function Dashboard() {
  return (
    <section className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Admin</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {ENTITY_SLUGS.map((slug) => (
          <li key={slug} className="d-card d-card-bordered">
            <div className="d-card-body">
              <h2 className="d-card-title">{ENTITIES[slug].plural}</h2>
              <div className="d-card-actions">
                <Link to={`/admin/${slug}`} className="d-btn d-btn-sm">
                  Manage
                </Link>
                <Link to={`/admin/${slug}/new`} className="d-btn d-btn-sm d-btn-primary">
                  Add
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Dashboard;
