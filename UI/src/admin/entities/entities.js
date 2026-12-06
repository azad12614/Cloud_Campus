// One config per admin entity. A field is required unless it has isOptional. The API paths and field names come from API/index.js and the old admin forms.
export const ENTITIES = {
  members: {
    label: "Member",
    plural: "Members",
    api: {
      list: "/all-members",
      one: "/member",
      add: "/add-member",
      update: "/update-member",
      remove: "/delete-member",
    },
    fields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email" },
      { name: "role", label: "Role" },
      { name: "company", label: "Company" },
      { name: "image", label: "Image URL", isOptional: true },
    ],
    columns: ["name", "email", "role", "company"],
  },
  courses: {
    label: "Course",
    plural: "Courses",
    api: {
      list: "/all-courses",
      one: "/course",
      add: "/add-course",
      update: "/update-course",
      remove: "/delete-course",
    },
    fields: [
      { name: "semester", label: "Semester" },
      { name: "code", label: "Code" },
      { name: "name", label: "Name" },
      { name: "credit", label: "Credit" },
      { name: "coCourse", label: "Co-requisite", isOptional: true },
      { name: "preCourse", label: "Pre-requisite", isOptional: true },
      { name: "image", label: "Image URL", isOptional: true },
    ],
    columns: ["semester", "code", "name", "credit"],
  },
  sections: {
    label: "Section",
    plural: "Sections",
    api: {
      list: "/all-sections",
      one: "/section",
      add: "/add-section",
      update: "/update-section",
      remove: "/delete-section",
    },
    fields: [
      { name: "name", label: "Name" },
      { name: "image", label: "Image URL", isOptional: true },
    ],
    columns: ["name", "image"],
  },
  teachers: {
    label: "Teacher",
    plural: "Teachers",
    api: {
      list: "/all-sir",
      one: "/sir",
      add: "/add-sir",
      update: "/update-sir",
      remove: "/delete-sir",
    },
    fields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email" },
      { name: "number", label: "Mobile" },
      { name: "role", label: "Role" },
      { name: "phd", label: "Ph.D." },
      { name: "msc", label: "M.Sc." },
      { name: "bsc", label: "B.Sc." },
      { name: "gs", label: "Google Scholar URL", isOptional: true },
      { name: "rg", label: "ResearchGate URL", isOptional: true },
      { name: "od", label: "ORCID URL", isOptional: true },
      { name: "image", label: "Image URL", isOptional: true },
    ],
    columns: ["name", "email", "number", "role"],
  },
};

export const ENTITY_SLUGS = Object.keys(ENTITIES);

// Turns a route parameter into an entity config, or null. The rest of the code never sees a bad slug.
export function findEntity(slug) {
  return typeof slug === "string" && Object.hasOwn(ENTITIES, slug) ? ENTITIES[slug] : null;
}
