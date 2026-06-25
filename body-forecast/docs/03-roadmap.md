# BodyMind AI – Roadmap

Iterative Entwicklung. Nach **jedem** Meilenstein gibt es lauffähigen Code.

## M1 – Intelligent Core ✅ (diese Lieferung)

Das lernende Fundament. Macht aus dem Tagebuch ein Modell.

- Erweitertes Datenmodell (Knochenmasse, Blutdruck, Blutzucker; Entitäten für Meal/Workout
  als Typen scaffolded).
- **Adaptive Body Model**: personalisierter TDEE mit Konfidenz, Fett-/Muskel-Anteil an
  Änderung, gelernte Wasserreaktion auf Kohlenhydrate, Schlafeffekt – alles nachvollziehbar.
- **Simulation**: beliebige Was-wäre-wenn-Szenarien (Kalorien, Lauf-/Krafteinheiten) →
  Gewicht/Fett/Muskel/Zieltermin mit Unsicherheitsband.
- **Probabilistische Prognose**: Gewicht morgen/7/30/90 Tage + Wahrscheinlichkeit der
  Zielerreichung.
- **KI-Coach**: täglicher begründeter Morgenbericht. Default offline (Heuristik); Provider
  (Claude/GPT/Gemini/Ollama/LM Studio) über Settings einsteckbar (opt-in).
- **Analytics**: Charts inkl. HRV, Schlaf, Trainingsbelastung, Vitalwerte, Prognose.
- Settings-Seite für KI-Provider; Privacy-by-default.

## M2 – Clean Architecture & Tests

- Move-Refactoring auf `domain/application/ports/infrastructure`.
- Vitest-Suite für alle Domänenmodelle (Energiebilanz, Wasser, Simulation).
- Repository-Wechsel auf **SQLite** (sql.js), Domain unverändert.
- Monte-Carlo-Unsicherheit statt linearer Bänder.

## M3 – Ernährung intelligent

- **Foto → Lebensmittelerkennung** über VisionProvider (mehrere Hypothesen mit Wahrscheinlichkeit).
- **Portionsschätzung** (Referenzobjekte, Tiefenschätzung) + Korrektur-Lernschleife.
- **Barcode-Scanner** (Open Food Facts) → Makros/Mikros/Allergene.
- **OCR** für Nährwerttabellen/Rezepte/Einkaufslisten.
- **Kühlschrankmodus** und **Restaurantmodus** (zielbasierte Empfehlung).

## M4 – Health-Integrationen & Sync

- Importer: Apple Health (Export-XML/CSV), Withings, Garmin, Polar, Fitbit, Health Connect.
- Optionale E2E-verschlüsselte Cloud-Synchronisation.
- Hintergrund-Reconciliation mehrerer Quellen (Dedupe, Priorität).

## M5 – Training & Performance

- Trainingsstress-Bilanz (akut/chronisch), Form/Fatigue.
- VO₂max-Trend, Leistungsprognose, Erholungs-Score aus HRV/Schlaf/RHR.

## M6 – Tiefes Twin-Lernen

- Längsschnitt-Modelle über Jahre; individuelle Stoffwechsel-Reaktionsprofile.
- Kausale Zusammenhangserkennung (z. B. Schlaf↔Abnahme) mit Konfidenz.
- Persönliche „Was-treibt-mein-Gewicht"-Erklärungen.

## Querschnitt (laufend)

Nachvollziehbarkeit, sichtbare Unsicherheit, Nutzerkorrekturen als Trainingssignal,
Privacy-by-default, Barrierefreiheit, Performance.
