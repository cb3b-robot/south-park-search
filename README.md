# South Park Search

A searchable dialogue-index frontend prototype. The repository deliberately contains no dialogue corpus or video. Load a JSON file of properly sourced and verified lines in the browser to exercise search, filters, result totals, chronological sorting, and authorized clip playback.

## Run locally

```sh
npm test
npm start
```

Open http://localhost:4173.

## Deploy

The static app can be published with GitHub Pages from the repository root. The included workflow publishes on pushes to `main`. The imported browser data is local to each visitor; a complete shared archive requires an authorized data source, backend API, and database. See [ARCHITECTURE.md](ARCHITECTURE.md).
