/* slug.js — id pendek per karya untuk link langsung, mis. #sistem-presensi (dipakai index.html dan galeri.js) */
export const slugify = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'karya';
export function slugsOf(items) {
  const seen = {};
  return items.map(it => { const s = slugify(it.t); if (seen[s]) return s + '-' + (++seen[s]); seen[s] = 1; return s; });
}