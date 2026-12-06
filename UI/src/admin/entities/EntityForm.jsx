import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../api.js";
import { API_URL } from "../../config.js";
import { useEntity } from "./useEntity.js";

function EntityForm() {
  const { slug, entity } = useEntity();
  const { id } = useParams();
  if (entity === null) return <Navigate to="/admin" replace />;
  // The key remounts the form when the entity or record changes, so its state starts fresh.
  return <EntityFields key={`${slug}/${id ?? "new"}`} slug={slug} entity={entity} id={id} />;
}

function EntityFields({ slug, entity, id }) {
  const navigate = useNavigate();
  const isEdit = id !== undefined;

  const [values, setValues] = useState(() =>
    Object.fromEntries(entity.fields.map(({ name }) => [name, ""]))
  );
  const [status, setStatus] = useState(isEdit ? "loading" : "ready");
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return undefined;
    let isCurrent = true;
    fetch(`${API_URL}${entity.api.one}/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!isCurrent) return;
        if (data === null) {
          setStatus("error");
          return;
        }
        setValues(Object.fromEntries(entity.fields.map(({ name }) => [name, data[name] ?? ""])));
        setStatus("ready");
      })
      .catch(() => {
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [entity, id, isEdit]);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    const path = isEdit ? `${entity.api.update}/${id}` : entity.api.add;
    try {
      const response = await apiFetch(path, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        setError(`Could not save (HTTP ${response.status}).`);
        return;
      }
      const result = await response.json();
      if (result.acknowledged !== true) {
        setError("The server did not confirm the save.");
        return;
      }
      navigate(`/admin/${slug}`);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl p-6 md:p-8">
      <h1 className="mb-4 text-3xl font-semibold text-brand-ink">
        {isEdit ? "Edit" : "Add"} {entity.label}
      </h1>

      {status === "loading" && <p>Loading...</p>}
      {status === "error" && <p role="alert">Could not load this {entity.label}.</p>}

      {status === "ready" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-lg border border-slate-200 border-t-4 border-t-brand bg-white p-6 shadow-sm">
          {entity.fields.map((field) => (
            <label key={field.name} className="flex flex-col gap-1 text-sm font-medium">
              {field.label}
              <input
                type="text"
                name={field.name}
                className="d-input d-input-bordered"
                value={values[field.name] ?? ""}
                onChange={(event) =>
                  setValues((current) => ({ ...current, [field.name]: event.target.value }))
                }
                required={field.isOptional !== true}
              />
            </label>
          ))}
          {error !== null && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button type="submit" className="d-btn d-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </button>
            <Link to={`/admin/${slug}`} className="d-btn">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}

export default EntityForm;
