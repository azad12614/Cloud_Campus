import { useParams } from "react-router-dom";
import { findEntity } from "./entities.js";

// Returns { slug, entity } for the current route. entity is null for an unknown slug.
export function useEntity() {
  const { entity: slug } = useParams();
  return { slug, entity: findEntity(slug) };
}
