# ResellOS – Scrappa Price Intelligence

## Dateien
- `index.html`: vollständige ResellOS-App mit neuem Price-Intelligence-Modul
- `worker.js`: Cloudflare-Worker als sicherer Scrappa-Proxy

## 1. Cloudflare Worker veröffentlichen
1. Cloudflare Dashboard → Workers & Pages → Create → Worker.
2. Worker-Namen z. B. `resellos-scrappa` wählen.
3. `worker.js` als vollständigen Worker-Code einfügen und Deploy drücken.
4. Worker öffnen → Settings → Variables and Secrets.
5. Secret hinzufügen: Name `SCRAPPA_API_KEY`, Value = dein Scrappa-Key. Als Secret speichern, nicht als normale Variable.
6. Variable `ALLOWED_ORIGIN` als Text hinzufügen und auf die exakte GitHub-Pages-Adresse setzen, z. B. `https://DEINNAME.github.io` (ohne `/resellos/`).
7. Speichern/Deploy. Die Worker-URL sieht ungefähr so aus: `https://resellos-scrappa.DEINACCOUNT.workers.dev`.

## 2. Frontend verbinden
1. GitHub-Repository `resellos` öffnen.
2. `index.html` durch diese Datei ersetzen (Upload files oder Datei direkt bearbeiten).
3. In `index.html` nach `const PRICE_API_BASE` suchen.
4. Ersetze die leere Zeichenfolge `""` durch deine Worker-URL, z. B. `"https://resellos-scrappa.DEINACCOUNT.workers.dev"`.
5. Commit changes. Danach GitHub Pages neu laden.

## 3. Test
Price Intelligence → nach `iPhone 16` suchen → Produktdetails & Angebote öffnen. Preisverlauf erscheint nur bei Produkten mit öffentlichem Varianten-Slug.

## Sicherheit / Hinweise
- Den Scrappa-Key niemals in `index.html`, `sw.js`, GitHub oder Screenshots einfügen. Er gehört nur in das Cloudflare Secret `SCRAPPA_API_KEY`.
- `ALLOWED_ORIGIN` begrenzt Browser-Aufrufe auf deine GitHub-Pages-Origin. Zusätzlich in Cloudflare eine Rate-Limiting-Regel für den Worker aktivieren, damit Dritte nicht unnötig Credits verbrauchen.
- Scrappa-Datenquelle ist Trovaprezzi, nicht Geizhals.
- Preisverlauf ist nur verfügbar, wenn Scrappa einen passenden `variant_slug` und eine öffentliche Serie bereitstellt.
- Der Worker leitet Suchanfragen, Produktdetails und Preisverlauf durch; er speichert keine API-Keys im Frontend.
