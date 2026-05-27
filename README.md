# BCI Kundanalys – Static Dashboard (v2)

Detta repo är en statisk dashboard som laddar data från **data.json** (ingen Excel-uppladdning) och renderar:
- Sidebar + vyer: Dashboard, Kunder, Bransch, Trendanalys, Branschinställningar, Koncerninställningar
- Diagram med Chart.js

## Struktur
- index.html
- styles.css (från original-HTML)
- app.js (portad logik, laddar data.json)
- data.json (din export)

## Kör lokalt
Öppna inte via file:// (CORS). Kör en enkel lokal server:

```bash
python -m http.server 8000
```

Öppna http://localhost:8000

## GitHub Pages
1. Skapa nytt repo och ladda upp filerna.
2. Settings → Pages → Deploy from branch → main /(root)

## Uppdatera data
Byt ut **data.json** och committa.

## Notering
Refresh-knappen (⟳) laddar om data.json (cache-bypass).
