// These identifiers are public bookmarks. Keep them stable when titles change.
const slugs = [
  'jml', 'identity-accounts', 'jdbc-onboarding', 'saviynt-rules',
  'saviynt-analytics', 'access-requests', 'identity-warehouse', 'connectors',
  'reporting', 'rbac', 'provisioning-checklist', 'jdbc-troubleshooting',
  'integration-interview', 'sod'
];

export function noteHash(id) {
  return '#notes/' + slugs[id];
}

export function parseNoteHash(hash) {
  if (!hash.startsWith('#notes/')) return null;
  const id = slugs.indexOf(hash.slice(7));
  return id < 0 ? null : id;
}
