export const sectionNames = {
  week: "Week calendar",
  next: "Up next",
  tasks: "My tasks",
  habits: "Daily habits",
};
const defaults = Object.keys(sectionNames);

// Old backups have no layout. Always recover missing sections and ignore stale IDs.
export function homeLayout(input) {
  const ids = Array.isArray(input?.order) ? input.order : [];
  const order = [
    ...new Set([...ids.filter((id) => defaults.includes(id)), ...defaults]),
  ];
  const hidden = order.filter(
    (id) => Array.isArray(input?.hidden) && input.hidden.includes(id),
  );
  return { order, hidden: hidden.length === order.length ? [] : hidden };
}
