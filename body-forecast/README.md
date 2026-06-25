# BodyMind AI – Digital Human Twin

Eine lokale, lernende Gesundheits-App, die deinen Körper als **mathematisches Modell**
abbildet: Sie versteht deinen Stoffwechsel, prognostiziert Gewicht & Körperkomposition,
simuliert Szenarien und gibt **begründete** Empfehlungen – vollständig offline lauffähig.

> ⚠️ BodyMind AI stellt **keine medizinische Diagnose**. Alle Werte sind persönliche Messdaten
> und daraus berechnete Trends, Modelle und Prognosen. Daten bleiben standardmäßig **lokal**.

> Hinweis: Der Projektordner heißt aus Historie weiter `body-forecast/`; das Produkt heißt
> BodyMind AI (zuvor „Body Forecast").

## Was die App heute kann (V1.0 / Meilenstein M1)

- **KI-Coach (Morgenbericht).** Täglicher, begründeter Bericht mit konkreter Kalorien-/Protein-/
  Trainingsempfehlung. Läuft per Default **offline** (deterministische Heuristik). Optional
  einsteckbar: Ollama, LM Studio (lokal) sowie Claude, OpenAI, Gemini (Cloud, opt-in).
- **Adaptive Body Model (Digital Twin).** Täglich neu trainiert:
  - personalisierter **TDEE mit Konfidenzintervall** (Regression der Trendgewichts-Steigung +
    Energiebilanz),
  - **Fettanteil** an der Gewichtsänderung (proteinsensitiv),
  - **gelernte Wasserreaktion auf Kohlenhydrate**,
  - **Schlafeffekt** auf die Abnahmerate – jeweils mit Klartext-Erklärung und Konfidenz.
- **Prognose.** Gewicht für 7/30/90 Tage, Zieltermin und Unsicherheitsband (±0,5–1,5 kg).
- **Simulation.** „Was wäre, wenn …?" – Regler für Kalorien, Lauf-/Krafteinheiten, Schlaf und
  Zeitraum → projiziertes Gewicht/Fett/Muskel/Zieltermin mit Band.
- **Erholungsmodell.** Recovery-Score aus HRV, Ruhepuls, Schlaf und Belastung.
- **Analytics.** Gewicht & Trend, Fett/Muskel, Kalorien vs. Verbrauch, Schlaf & HRV,
  Trainingsbelastung, Vitalwerte, Prognosekurve.
- **Privacy-by-default.** localStorage, keine Cloud-Pflicht; Cloud-KI nur nach expliziter Freigabe.

## Geplant (Roadmap, siehe `docs/03-roadmap.md`)

M2 Clean-Architecture-Refactor + Tests + SQLite · M3 Foto-Lebensmittelerkennung, Portions­schätzung,
Barcode, OCR, Kühlschrank-/Restaurantmodus · M4 Health-Importe (Apple/Withings/Garmin/Polar/Fitbit)
+ Cloud-Sync · M5 Training/Performance (VO₂max) · M6 tiefes Twin-Lernen.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [`docs/00-product-strategy.md`](docs/00-product-strategy.md) | Vision, Abgrenzung, Prinzipien, Erfolgskriterien |
| [`docs/01-architecture.md`](docs/01-architecture.md) | Clean Architecture, Schichten, KI-Strategie |
| [`docs/02-data-model.md`](docs/02-data-model.md) | Datenmodell + **ER-Diagramm** (Mermaid) |
| [`docs/03-roadmap.md`](docs/03-roadmap.md) | Meilensteine M1–M6 |
| [`docs/04-mvp.md`](docs/04-mvp.md) | MVP-Definition & Definition of Done |

## Technologie

React 18 + TypeScript (strict) · Vite 5 · Tailwind CSS 3 · Recharts · Persistenz: localStorage
(JSON) hinter Repository-Schnittstelle. Wissenschaftliche Modelle liegen framework-frei in
`src/lib/` (entspricht der Domain-Schicht) und sind damit testbar und austauschbar.

## Schnellstart

Voraussetzung: Node.js ≥ 18.

```bash
cd body-forecast
npm install
npm run dev        # http://localhost:5173
```

Beim ersten Start werden **Beispieldaten** geladen (46 J., 188 cm, 101,6 → 95 kg,
~10.670 Schritte, Schlaf ~6h27, Ruhepuls 52). Über *Einstellungen → Datenverwaltung* lassen sich
Beispieldaten neu laden oder alle Einträge löschen.

### KI-Provider aktivieren (optional)

- **Lokal (offline):** Standard, keine Konfiguration nötig.
- **Ollama / LM Studio:** lokalen Server starten, in *Einstellungen* auswählen (Basis-URL/Modell
  optional anpassen). Bleibt auf dem Gerät.
- **Claude / OpenAI / Gemini:** Provider wählen, API-Key eintragen **und** „Cloud-KI erlauben"
  aktivieren. Erst dann werden Tagesfakten an den Dienst gesendet. Wichtig: Die **Zahlen** der
  Empfehlung werden immer lokal berechnet – das LLM formuliert nur den Fließtext.

### Weitere Befehle

```bash
npm run build     # Produktions-Build (tsc + Vite)
npm run preview   # Build lokal ansehen
npm run lint      # TypeScript-Typprüfung
```

## Projektstruktur

```
body-forecast/
├─ docs/                     # Strategie, Architektur, ER-Modell, Roadmap, MVP
├─ src/
│  ├─ types/                 # Datenmodell (DailyEntry, Meal, Workout, Settings …)
│  ├─ data/                  # Standardprofil + Beispieldaten-Generator
│  ├─ lib/                   # Domänenlogik (framework-frei)
│  │  ├─ calculations.ts     #   Trendgewicht, Durchschnitte, TDEE
│  │  ├─ stats.ts            #   Regression, Korrelation, Konfidenz
│  │  ├─ bodyModel.ts        #   Adaptive Body Model (Digital Twin)
│  │  ├─ recovery.ts         #   Erholungsmodell
│  │  ├─ forecast.ts         #   Prognose + Empfehlungen
│  │  ├─ simulation.ts       #   Szenario-Engine
│  │  └─ coach/              #   KI-Coach (Port + Provider-Adapter)
│  ├─ context/               # DataProvider (State + localStorage)
│  ├─ components/            # StatCards, Coach-/BodyModel-Karten, Charts
│  └─ pages/                 # Dashboard, Eingabe, Analytics, Simulation, Einstellungen
└─ README.md
```

## Designprinzipien

Apple-nahes, minimalistisches Dark-Mode-Design, mobile-first und Desktop-tauglich. Jede Kennzahl
ist **nachvollziehbar** (Erklärtext/Tooltip), **Unsicherheit** wird sichtbar gemacht, und der
Nutzer behält jederzeit die Kontrolle über seine Daten.
