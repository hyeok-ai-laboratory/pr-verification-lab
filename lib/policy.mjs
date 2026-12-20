export function risk(paths, impacts=[]) {
  if (!paths.length) throw Error('missing paths');
  if (impacts.some(x=>x === 'sensitive') ||
      paths.some(p=>/^(\.github\/|hooks\/|lib\/(points|policy)|migrations\/)|(^|\/)(auth|payment|security)\//.test(p))) return 'HIGH';
  if (impacts.length || paths.some(p=>! /^(docs\/.*\.md|README\.md)$/.test(p))) return 'MEDIUM';
  return 'LOW';
}

export function confirmed(level, sha, author, comments) {
  if (level === 'LOW') return true;
  const expected='/confirm '+sha;
  return comments.some(c=>c.user.login===author && c.user.type==='User' &&
    c.created_at===c.updated_at && c.body.trim()===expected);
}

// Fixture adapter only. A missing review must never mean zero findings.
export function combine(reports) {
  if (reports.length!==2 || reports.some(r=>r?.status!=='ok'||!Array.isArray(r.findings)||!Array.isArray(r.impacts))) throw Error('incomplete review');
  const unique=new Map();
  for(const {findings} of reports) for(const f of findings) {
    if(!f.key || typeof f.blocking!=='boolean') throw Error('invalid finding');
    unique.set(f.key, Boolean(unique.get(f.key)||f.blocking));
  }
  return {count:unique.size, blocked:[...unique.values()].some(Boolean), impacts:reports.flatMap(r=>r.impacts)};
}
