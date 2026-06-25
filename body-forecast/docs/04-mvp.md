# BodyMind AI – MVP-Definition (V1.0 = Meilenstein M1)

## Leitfrage

> Was ist der kleinste Funktionsumfang, der die Vision „lernendes Modell statt Tagebuch"
> **beweist** und täglich nützlich ist?

Antwort: ein **personalisiertes, nachvollziehbares Körpermodell** mit **Prognose**,
**Simulation** und **begründetem KI-Coach** – vollständig offline lauffähig.

## In-Scope (V1.0)

1. **Datenerfassung** manuell für alle Tageswerte inkl. Vitalparameter; lokale Persistenz.
2. **Adaptive Body Model** (täglich neu trainiert):
   - personalisierter TDEE mit Konfidenzintervall (aus Energiebilanz der Trendgewichts­änderung),
   - Anteil Fett vs. Muskel an der Gewichtsänderung (proteinsensitiv),
   - gelernte **Wasserreaktion auf Kohlenhydrate** (Korrelation Carbs → Folgetag-Gewicht),
   - **Schlafeffekt** auf die Abnahmerate,
   - Stichprobengröße + Konfidenzlabel, alles mit Klartext-Erklärung.
3. **Prognose**: morgen / 7 / 30 / 90 Tage + Zieltermin + Wahrscheinlichkeit + Unsicherheitsband.
4. **Simulation**: Szenario-Regler (Tage, Kalorien, Lauf-/Krafteinheiten, Schlaf) →
   projiziertes Gewicht/Fett/Muskel/Zieltermin mit Band.
5. **KI-Coach**: Morgenbericht mit Empfehlung + Begründung; Default offline, Cloud opt-in.
6. **Analytics**: Gewicht/Trend, Fett/Muskel, Kalorien vs. Verbrauch, Schlaf, HRV,
   Trainingsbelastung, Prognosekurve.
7. **Settings**: KI-Provider-Auswahl, Cloud-Freigabe (default aus), Beispieldaten/Reset.

## Out-of-Scope (spätere Meilensteine)

- Foto-Lebensmittelerkennung, Portionsschätzung, Barcode, OCR, Kühlschrank-/Restaurantmodus (M3).
- Automatische Health-Importe Apple/Withings/Garmin/Polar/Fitbit (M4).
- SQLite-Persistenz, Cloud-Sync, Monte-Carlo (M2/M4).
- VO₂max-/Performance-Prognose (M5).

## Definition of Done (V1.0)

- App startet lokal (`npm run dev`), keine Konsolenfehler, `tsc` & `build` grün.
- Body-Model, Prognose, Simulation und Coach liefern Werte **mit Konfidenz/Erklärung**.
- Coach funktioniert **ohne** Internet und ohne API-Key.
- Cloud-KI ist nur nach expliziter Nutzer-Freigabe aktiv.
- Alle Kennzahlen sind nachvollziehbar (Tooltip/Erklärtext).

## Akzeptanz-Szenario (Beispieldaten)

Nutzer öffnet die App → sieht TDEE ≈ 2.7–3.2k kcal mit Konfidenz, Prognose mit Band,
einen Morgenbericht mit konkreter Kalorien-/Protein-Empfehlung und Begründung, und kann ein
Szenario („30 Tage 2.400 kcal, 4× Laufen, 2× Kraft") simulieren und das Ergebnis sehen.
