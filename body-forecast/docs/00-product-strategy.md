# BodyMind AI – Produktstrategie

## Vision

BodyMind AI ist ein **Digital Human Twin**: ein lernendes mathematisches Modell des eigenen
Körpers, das Daten nicht nur sammelt, sondern versteht, prognostiziert, simuliert und
begründete Entscheidungen empfiehlt. Es soll den eigenen Stoffwechsel von Tag zu Tag besser
verstehen als der Nutzer selbst.

## Was BodyMind AI von bestehenden Apps unterscheidet

| Dimension | MyFitnessPal / Yazio | Withings / Apple Health | **BodyMind AI** |
|---|---|---|---|
| Datenrolle | Tagebuch | Dashboard | **Lernendes Modell** |
| TDEE | Formel (statisch) | grobe Schätzung | **personalisiert, täglich nachtrainiert, mit Konfidenz** |
| Wasser/Glykogen | ignoriert | geglättet | **als individuelle Reaktion gelernt** |
| Prognose | linear | keine | **probabilistisch mit Unsicherheitsband** |
| Simulation | keine | keine | **beliebige Was-wäre-wenn-Szenarien** |
| Empfehlung | generisch | keine | **begründet, datenbasiert, individuell** |
| KI | keine | keine | **provider-agnostisch, lokal-first** |
| Datenhoheit | Cloud-Pflicht | Cloud | **lokal per Default** |

## Leitprinzipien (nicht verhandelbar)

1. **Lernendes System statt Tagebuch.** Jede Information verbessert das Modell.
2. **Nachvollziehbarkeit.** Jede Zahl ist erklärbar; keine Blackbox.
3. **Unsicherheit ist sichtbar.** Konfidenzintervalle statt Scheingenauigkeit.
4. **Nutzerkontrolle.** Korrekturen sind erwünscht und trainieren das Modell.
5. **Privacy-by-default.** Daten bleiben lokal; Cloud-KI ist explizit opt-in.
6. **Offline-first.** Kernfunktionen funktionieren ohne Internet und ohne API-Keys.

## Zielnutzer

Primär: datenaffine Selbstoptimierer mit Smart-Scale + Wearable, die Körperkomposition
zielgerichtet steuern (Recomp, Cut, Performance). Sekundär: Coaches/Sportwissenschaftler,
die Modelle und Begründungen nachvollziehen wollen.

## Erfolgskriterien

- **Prognosegüte:** mittlerer Fehler der 7-/30-Tage-Gewichtsprognose < Unsicherheitsband.
- **Modell-Kalibrierung:** beobachtete Werte liegen in ~X % der Fälle im X-%-Konfidenzband.
- **Vertrauen:** jede Empfehlung trägt eine Begründung und eine Konfidenz.
- **Privacy:** ohne Nutzeraktion verlässt kein Byte das Gerät.

## Monetarisierung (später, nicht MVP)

Lokale Kern-App kostenlos/einmalig; optionale Cloud-Sync- und Premium-KI-Coach-Stufen.
Niemals Datenverkauf – das widerspricht der Vision.

## Nicht-Ziele

- Keine medizinische Diagnose oder Therapie.
- Kein Ersatz für ärztlichen Rat.
- Keine Gamification um ihrer selbst willen.
