import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiFetch } from "../../api.js";
import { API_URL } from "../../config.js";
import { useEntity } from "./useEntity.js";

function EntityList() {
  const { slug, entity } = useEntity();
  if (entity === null) return <Navigate to="/admin" replace />;
  // The key remounts the table when the entity changes, so its state starts fresh.
  return <EntityTable key={slug} slug={slug} entity={entity} />;
}

function EntityTable({ slug, entity }) {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    fetch(`${API_URL}${entity.api.list}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!isCurrent) return;
        setRows(data);
        setStatus("ready");
      })
      .catch(() => {
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [entity]);

  const needle = search.trim().toLowerCase();
  const visibleRows = rows.filter((row) =>
    entity.columns.some((column) => String(row[column] ?? "").toLowerCase().includes(needle))
  );

  async function handleDelete(id) {
    setMessage(null);
    const response = await apiFetch(`${entity.api.remove}/${id}`, { method: "DELETE" });
    setConfirmId(null);
    if (!response.ok) {
      setMessage(`Could not delete (HTTP ${response.status}).`);
      return;
    }
    setRows((current) => current.filter((row) => row._id !== id));
  }

  return (
    <section className="p-6 md:p-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold text-brand-ink">{entity.plural}</h1>
        <input
          type="search"
          className="d-input d-input-bordered d-input-sm ml-auto"
          placeholder="Search"
          aria-label={`Search ${entity.plural}`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link to={`/admin/${slug}/new`} className="d-btn d-btn-primary d-btn-sm">
          Add {entity.label}
        </Link>
      </div>

      {message !== null && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {message}
        </p>
      )}
      {status === "loading" && <p>Loading...</p>}
      {status === "error" && <p role="alert">Could not load {entity.plural}.</p>}
      {status === "ready" && visibleRows.length === 0 && <p>No {entity.plural} found.</p>}

      {status === "ready" && visibleRows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="d-table d-table-zebra">
            <thead>
              <tr>
                {entity.columns.map((column) => (
                  <th key={column}>
                    {entity.fields.find((field) => field.name === column)?.label ?? column}
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row._id}>
                  {entity.columns.map((column) => (
                    <td key={column} className="max-w-xs truncate">
                      {String(row[column] ?? "")}
                    </td>
                  ))}
                  <td className="whitespace-nowrap">
                    {confirmId === row._id ? (
                      <span className="flex items-center gap-2">
                        Delete?
                        <button
                          type="button"
                          className="d-btn d-btn-error d-btn-xs"
                          onClick={() => handleDelete(row._id)}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          className="d-btn d-btn-xs"
                          onClick={() => setConfirmId(null)}
                        >
                          No
                        </button>
                      </span>
                    ) : (
                      <span className="flex gap-2">
                        <Link to={`/admin/${slug}/${row._id}/edit`} className="d-btn d-btn-xs">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="d-btn d-btn-outline d-btn-xs"
                          onClick={() => setConfirmId(row._id)}
                        >
                          Delete
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default EntityList;
