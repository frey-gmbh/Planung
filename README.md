# Planungstafel

Eine schlanke, lokal gespeicherte Planungstafel mit Drag & Drop. Aufgaben lassen sich anlegen, zwischen Spalten verschieben und nachträglich bearbeiten.

## Features

- Vier Spalten: Backlog, In Arbeit, Review, Fertig
- Drag & Drop zwischen Spalten
- Priorität (hoch, mittel, niedrig) und optionales Fälligkeitsdatum
- Bearbeiten und Löschen bestehender Karten
- Lokale Speicherung im Browser (LocalStorage) inkl. Startdaten zum Ausprobieren

## Entwicklung starten

```bash
npm install
npm start
```

Der Server läuft standardmäßig auf [http://localhost:3000](http://localhost:3000) und dient die statischen Assets aus `public/` aus.

## Projektstruktur

- `public/` – statische Assets (HTML, CSS, JS)
- `server.js` – minimaler Node-Server für lokale Auslieferung
- `package.json` – Abhängigkeiten und Skripte

## Deployment-Hinweis

Das Repository enthält einen Azure Web Apps Workflow (`.github/workflows/azure-webapps-node.yml`). Setze `AZURE_WEBAPP_NAME` und das Secret `AZURE_WEBAPP_PUBLISH_PROFILE`, um Builds automatisch zu veröffentlichen.
