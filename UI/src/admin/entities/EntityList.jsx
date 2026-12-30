import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiFetch } from "../../api.js";
import { useEntity } from "./useEntity.js";
import { useEntityApi } from "../../useEntityApi.js";

function EntityList() {
  const { slug, entity } = useEntity();
  if (entity === null) return <Navigate to="/admin" replace />;
  return <EntityTable key={entity.label} slug={slug} entity={entity} />;
}

function EntityTable({ slug, entity }) {
  const { data, loading, error } = useEntityApi(entity.api.list);
  const [deletedIds, setDeletedIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [message, setMessage] = useState(null);

  const rows = (data ?? []).filter((row) => !deletedIds.has(row._id));

  const needle = search.trim().toLowerCase();
  const visibleRows = rows.filter((row) =>
    entity.columns.some((column) => String(row[column] ?? "").toLowerCase().includes(needle))
  );

  async function handleDelete(id) {
    setMessage(null);
    setDeletedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    const response = await apiFetch(`${entity.api.remove}/${id}`, { method: "DELETE" });
    setConfirmId(null);
    if (!response.ok) {
      setDeletedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setMessage(`Could not delete (HTTP ${response.status}).`);
      return;
    }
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
      {loading && <p>Loading...</p>}
      {error !== null && <p role="alert">Could not load {entity.plural}.</p>}
      {!loading && error === null && visibleRows.length === 0 && (
        <p>No {entity.plural} found.</p>
      )}

      {!loading && error === null && visibleRows.length > 0 && (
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
