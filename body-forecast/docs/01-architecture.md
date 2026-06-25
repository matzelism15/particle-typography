# BodyMind AI – Technische Architektur

## Architekturstil

**Clean Architecture, feature-based, offline-first.** Abhängigkeiten zeigen immer nach innen:
UI → Application → Domain. Infrastruktur (Persistenz, KI-Provider, Health-Importe) wird über
Interfaces (Ports) angebunden und per Dependency Injection ausgetauscht (Repository Pattern).

```
┌────────────────────────────────────────────────────────────┐
│  UI / Presentation  (React, Tailwind)                       │
│  features/{dashboard, entry, charts, simulation, coach,     │
│            settings}                                         │
└───────────────▲────────────────────────────┬───────────────┘
                │ ruft Use-Cases              │ liest View-Models
┌───────────────┴────────────────────────────▼───────────────┐
│  Application  (Use-Cases, Orchestrierung)                   │
│  estimateBodyModel · buildForecast · runSimulation ·        │
│  generateCoachReport · importHealthData                     │
└───────────────▲────────────────────────────┬───────────────┘
                │ nutzt Domänenlogik          │ nutzt Ports
┌───────────────┴─────────────┐   ┌───────────▼───────────────┐
│  Domain  (reine Logik,      │   │  Ports (Interfaces)        │
│  framework-frei, testbar)   │   │  EntryRepository           │
│  BodyModel · EnergyBalance  │   │  CoachProvider             │
│  WaterResponse · Forecast   │   │  HealthImporter            │
│  Simulation · Recovery      │   │  VisionProvider            │
└─────────────────────────────┘   └───────────▲───────────────┘
                                               │ implementiert
                              ┌────────────────┴────────────────┐
                              │  Infrastructure                 │
                              │  LocalStorageRepo · OllamaCoach │
                              │  ClaudeCoach · AppleHealthCSV   │
                              └─────────────────────────────────┘
```

## Schichten & Regeln

- **Domain** (`src/domain/`): pure Funktionen, keine I/O, keine React-Imports, voll testbar.
  Enthält die wissenschaftlichen Modelle (Energiebilanz, Wasserretention, Regeneration,
  Prognose, Simulation).
- **Application** (`src/application/`): Use-Cases, die Domain + Ports verbinden. Kennt keine
  konkrete Persistenz oder UI.
- **Ports** (`src/ports/`): Interfaces für austauschbare Infrastruktur.
- **Infrastructure** (`src/infrastructure/`): konkrete Adapter (localStorage, KI-Provider,
  Health-Importer).
- **Features/UI** (`src/features/`): React-Komponenten + Seiten, gruppiert nach Feature.
- **Shared** (`src/shared/`): Formatierung, UI-Primitives, Typen.

> **Status MVP:** Die laufende V1.0 setzt diese Trennung pragmatisch um – wissenschaftliche
> Modelle liegen bereits framework-frei in `src/lib/` (entspricht Domain), Ports für
> `CoachProvider` existieren. Vollständige Ordner-Umbenennung auf `domain/application/ports`
> erfolgt in Meilenstein M2 ohne Logikänderung (reines Move-Refactoring).

## KI-Strategie: das richtige Werkzeug pro Aufgabe

| Aufgabe | Technik | Begründung |
|---|---|---|
| TDEE, Wasserretention, Trend | **klassische Statistik / Regression** | nachvollziehbar, kalibrierbar, offline |
| Prognose Zeitreihe | **Energiebilanz-Modell + Kalman-artige Glättung** | physikalisch fundiert, mit Unsicherheit |
| Simulation | **deterministisches Modell + Monte-Carlo-Band** | reproduzierbar |
| Bilderkennung (Essen) | **Vision-LLM** (Claude/GPT/Gemini Vision) | offen, mehrere Hypothesen |
| Portionsschätzung | **Vision + Referenzobjekte + Heuristik** | korrigierbar, lernend |
| Morgenbericht / Empfehlung | **LLM** (austauschbar) oder lokale Heuristik | Sprache + Begründung |

**Provider-Abstraktion:** `CoachProvider` und `VisionProvider` sind Interfaces. Adapter:
`LocalHeuristicCoach` (default, offline), `OllamaCoach`/`LMStudioCoach` (lokal), `ClaudeCoach`,
`OpenAICoach`, `GeminiCoach` (Cloud, opt-in). Wechsel ohne Codeänderung in der App.

## Persistenz

- **MVP:** `localStorage` (JSON) hinter `EntryRepository`-Interface.
- **M2:** Wechsel auf **SQLite** (über `sql.js`/Tauri) durch Austausch des Repository-Adapters –
  Domain/Application bleiben unverändert.
- **M4:** optionale Ende-zu-Ende-verschlüsselte Cloud-Synchronisation.

## Technologie-Stack

- React 18 + TypeScript (strict), Vite 5, Tailwind 3, Recharts.
- Keine Backend-Pflicht; reine Client-App (offline-first).
- KI-Calls über `fetch` gegen austauschbare Endpunkte (lokal/Cloud).
- Tests: Domain-Logik mit Vitest (M2).

## Qualitätsprinzipien

SOLID, Dependency Injection, kleine reine Funktionen, explizite Typen, keine versteckten
Seiteneffekte, jede Berechnung mit Erklär-Metadaten (`explanation`, `confidence`).
