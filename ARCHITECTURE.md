# South Park Search architecture

## Prototype

This repository is a static frontend suitable for GitHub Pages. It contains no transcript corpus and no footage. A user can import a JSON array into the browser; the prototype validates required fields and keeps the data in local storage. Search is client side, returns every matching line, and orders results by season, episode, then start time. `Play all` advances across result rows that include a `clipUrl`. Clip URLs are supplied by the dataset and are opened/played directly; this project does not fetch or host media.

The importer schema is represented in the dialog in `index.html`. Every row requires an episode identifier, season/episode numbers, title, character, dialogue, start/end seconds, and a source URL. `clipUrl` is optional. Do not load unlicensed transcripts or clip URLs without authorization. The frontend cannot independently establish a provider's rights; dataset curation must.

## Scalable catalog path

For a complete catalog, replace local storage with an API and a relational database (PostgreSQL):

- `episodes(id, season_number, episode_number, title, air_date, source_id)` with a unique season/episode key.
- `characters(id, canonical_name)` plus aliases for transcript spelling variants.
- `transcript_lines(id, episode_id, character_id, start_ms, end_ms, text, source_id, verification_status)` indexed on `(episode_id, start_ms)`.
- `sources(id, source_url, license_or_permission, checked_at)` to preserve provenance and rights review.

Use PostgreSQL full text search with a GIN index for word and partial-token discovery, plus `pg_trgm` for substring and typo-tolerant matching. Exact phrase mode should use phrase queries or normalized positional tokens. Search endpoint pagination must preserve the chronological sort and return a total count (for example a window count or a separate count query). Character and season filters should be applied in the database. For large result sets use a stable cursor `(season_number, episode_number, start_ms, line_id)`.

An API can expose `GET /api/search?q=&mode=&character=&season=&cursor=` and return `{ total, results, nextCursor }`. The browser must retrieve all pages for a true Play All sequence, or request a server-created ordered play queue. A backend can be hosted separately (for example a managed Postgres service); GitHub Pages remains suitable for the static interface but cannot host the database or API.

## Media playback

Store only authorized provider URLs or licensed clip references. Prefer official embeds or provider deep links when the provider does not permit direct media URLs. Playback is conditional on a URL supplied in verified catalog data. Do not scrape, download, redistribute, proxy, or host copyrighted video as part of this project.

## Complete-catalog requirements

No complete authorized transcript and timestamp source was provided for this prototype. It therefore starts with zero lines. Completion depends on obtaining permissioned source material and a repeatable verification pipeline (speaker attribution, episode mapping, timing review, provenance, and correction workflow). Do not treat the UI or schema as evidence of catalog completeness.
