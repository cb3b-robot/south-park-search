# South Park Search

A searchable dialogue-index frontend prototype. The repository deliberately contains no dialogue corpus or video. The browser importer accepts lines only inside a catalog package with a documented rights review marked `authorized`. The starter [catalog template](docs/catalog-template.json) is intentionally pending and has no dialogue.

To prepare an approved import, fill in the rights record only after authorization is documented, then add verified lines using the shape shown in the import dialog. Timestamps and clip URLs are optional; untimed lines can still be searched and counted. The record is an editorial audit trail and does not substitute for permission. A Fandom script page is listed as a research lead in [docs/source-leads.json](docs/source-leads.json), with no dialogue copied into the catalog. `npm test` checks search behavior and blocks pending or incomplete rights manifests.

## Run locally

```sh
npm test
npm start
```

Open http://localhost:4173.

## Deploy

The static app can be published with GitHub Pages from the repository root. The included workflow publishes on pushes to `main`. The imported browser data is local to each visitor; a complete shared archive requires an authorized data source, backend API, and database. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
