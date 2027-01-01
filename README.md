# planner — مفكرتي

Daily planner for the phone: Today, Week, Month, Year, and the wins jar. Arabic (Egyptian), offline, installable.
Live: https://ham00dd.github.io/planner/

- Everything is stored on the device in `localStorage` under `planner.v1` (same key as the first version, so old data loads as it is).
- No account, no server, no network calls.
- `index.html` → `core.js` (state, migration, dates, router) → `ui.js` (pieces, gestures, sheets) → `screens-*.js`.
- The Android wrapper lives in the user's Drive, folder "Planner" / "Planner app" (`planner-apk-source.zip`), with its signing key.

## v3 — يوم بيتسجل، وسنة بتتجمع
- `#/log/<يوم>`: اليوم في دقيقة — مزاج، طاقة، "أنا فين في ده" (كويس في / محتاج رعاية / أضعف حاجة)، العادات، وسطر عن اليوم. كل حاجة اختيارية ولمسة واحدة. الوصول ليه من النهاردة بلمسة واحدة (كارت فوق)، ومن كل يوم في الأسبوع.
- السنة: خريطة كل يوم فيها مربع (١٢ شهر × ٣١ يوم)، وتحتها ١٢ صف: لكل شهر عدد الأيام المسجلة، متوسط المزاج من ٥، ونسبة العادات. ومخطط واحد للمزاج شهر بشهر. باقي أقسام السنة القديمة زي ما هي.
- بيانات جديدة في `days[k]`: `wh` (١ كويس في / ٢ محتاج رعاية / ٣ أضعف حاجة) و `note` (السطر). الترقية من غير ما تلمس أي قديم، ونفس المفتاح `planner.v1`.
