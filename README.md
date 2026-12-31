# planner — مفكرتي

Daily planner for the phone: Today, Week, Month, Year, and the wins jar. Arabic (Egyptian), offline, installable.
Live: https://ham00dd.github.io/planner/

- Everything is stored on the device in `localStorage` under `planner.v1` (same key as the first version, so old data loads as it is).
- No account, no server, no network calls.
- `index.html` → `core.js` (state, migration, dates, router) → `ui.js` (pieces, gestures, sheets) → `screens-*.js`.
- The Android wrapper lives in the user's Drive, folder "Planner" / "Planner app" (`planner-apk-source.zip`), with its signing key.
