export function validateLines(value) {
  if (!Array.isArray(value)) throw new Error('The JSON file must contain an array of transcript lines.');
  const required = ['episodeId', 'season', 'episode', 'title', 'character', 'text', 'start', 'end', 'source'];
  value.forEach((row, i) => {
    if (!row || typeof row !== 'object') throw new Error(`Line ${i + 1} must be an object.`);
    for (const key of required) if (row[key] === undefined || row[key] === null || row[key] === '') throw new Error(`Line ${i + 1} is missing “${key}”.`);
    if (!Number.isInteger(Number(row.season)) || Number(row.season) < 1 || !Number.isInteger(Number(row.episode)) || Number(row.episode) < 1) throw new Error(`Line ${i + 1} needs a valid season and episode number.`);
    if (!Number.isFinite(Number(row.start)) || !Number.isFinite(Number(row.end)) || Number(row.start) < 0 || Number(row.end) <= Number(row.start)) throw new Error(`Line ${i + 1} needs valid start and end timestamps.`);
    if (typeof row.text !== 'string' || typeof row.character !== 'string') throw new Error(`Line ${i + 1} needs text and character strings.`);
    try { const url = new URL(row.source); if (!['https:', 'http:'].includes(url.protocol)) throw new Error(); } catch { throw new Error(`Line ${i + 1} needs a valid source URL.`); }
    if (row.clipUrl) { try { const url = new URL(row.clipUrl); if (!['https:', 'http:'].includes(url.protocol)) throw new Error(); } catch { throw new Error(`Line ${i + 1} has an invalid clip URL.`); } }
  });
  return value.map(row => ({ ...row, season: Number(row.season), episode: Number(row.episode), start: Number(row.start), end: Number(row.end) }));
}
export function searchLines(lines, query, mode = 'any', filters = {}) {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return lines.filter(line => {
    if (filters.season && Number(line.season) !== Number(filters.season)) return false;
    if (filters.character && line.character.toLocaleLowerCase() !== filters.character.toLocaleLowerCase()) return false;
    const text = line.text.toLocaleLowerCase();
    const character = line.character.toLocaleLowerCase();
    if (mode === 'character') return character.includes(q);
    if (mode === 'phrase') return text.includes(q);
    return terms.some(term => text.includes(term) || character.includes(term));
  }).sort((a, b) => a.season - b.season || a.episode - b.episode || a.start - b.start);
}
export const formatTime = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
