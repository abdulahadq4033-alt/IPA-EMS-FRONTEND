// Maps object ids to their mounted three.js group so the gizmo can attach to them.
const registry = new Map();

export function registerObject(id, el) {
  if (el) registry.set(id, el);
  else registry.delete(id);
}

export function getObjectRef(id) {
  return registry.get(id) || null;
}
