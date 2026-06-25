# BodyMind AI – Datenmodell & ER-Diagramm

Alle Daten liegen lokal. Zeitreihen sind nach Datum indiziert. Das **BodyModelSnapshot** ist
das täglich neu trainierte Modell des Körpers – der Kern des Digital Human Twin.

## ER-Diagramm

```mermaid
erDiagram
    PROFILE ||--o{ DAILY_METRIC : "misst täglich"
    PROFILE ||--o{ MEAL : "isst"
    PROFILE ||--o{ WORKOUT : "trainiert"
    PROFILE ||--o{ BODY_MODEL_SNAPSHOT : "wird modelliert als"
    PROFILE ||--o{ FORECAST : "erhält"
    PROFILE ||--o{ SIMULATION : "simuliert"
    PROFILE ||--o{ COACH_REPORT : "bekommt"
    PROFILE ||--o{ DATA_SOURCE : "verbindet"
    PROFILE ||--|| SETTINGS : "konfiguriert"
    MEAL ||--o{ MEAL_ITEM : "enthält"
    FOOD ||--o{ MEAL_ITEM : "referenziert"
    BODY_MODEL_SNAPSHOT ||--o{ FORECAST : "speist"
    BODY_MODEL_SNAPSHOT ||--o{ SIMULATION : "speist"
    AI_PROVIDER ||--o{ SETTINGS : "ausgewählt in"

    PROFILE {
        string id PK
        int age
        int heightCm
        string sex
        float startWeight
        float targetWeight
        float bmr
    }
    DAILY_METRIC {
        string id PK
        string date "yyyy-mm-dd"
        float weight
        float fatMass
        float muscleMass
        float waterMass
        float boneMass
        float visceralFat
        int calorieIntake
        int protein
        int carbs
        int fat
        int steps
        int activeCalories
        int trainingMinutes
        float sleepHours
        int restingHeartRate
        float hrv
        int bloodPressureSys
        int bloodPressureDia
        float bloodGlucose
    }
    MEAL {
        string id PK
        string date
        string time
        string name
        string source "photo|barcode|ocr|manual"
        float confidence
        int kcal
        int protein
        int carbs
        int fat
    }
    MEAL_ITEM {
        string id PK
        string mealId FK
        string foodId FK
        float grams
    }
    FOOD {
        string id PK
        string name
        string barcode
        float kcalPer100g
        float proteinPer100g
        float carbsPer100g
        float fatPer100g
    }
    WORKOUT {
        string id PK
        string date
        string type "run|bike|strength|swim|hike|daily"
        int durationMin
        float distanceKm
        int avgHr
        int activeKcal
        float load "Trainingsstress"
    }
    BODY_MODEL_SNAPSHOT {
        string id PK
        string date
        float tdee
        float tdeeLow
        float tdeeHigh
        float weeklyRateKg
        float fatFractionOfChange
        float waterPerCarbKg
        float sleepEffect
        int sampleSize
        string confidence
    }
    FORECAST {
        string id PK
        string generatedAt
        float horizonDays
        float predictedWeight
        float low
        float high
        float probabilityTargetHit
    }
    SIMULATION {
        string id PK
        string name
        int days
        int intake
        int runsPerWeek
        int strengthPerWeek
        float resultWeight
        float resultFat
        float resultMuscle
        string targetDate
    }
    COACH_REPORT {
        string id PK
        string date
        string provider
        string summary
        string recommendation
        string rationale
        float recommendedIntake
        int recommendedProtein
    }
    DATA_SOURCE {
        string id PK
        string kind "appleHealth|withings|garmin|polar|fitbit|csv|healthConnect"
        string status
        string lastSync
    }
    AI_PROVIDER {
        string id PK
        string kind "claude|openai|gemini|ollama|lmstudio|local"
        string baseUrl
        string model
        bool   cloud
    }
    SETTINGS {
        string id PK
        string coachProvider
        string visionProvider
        bool   cloudAllowed
        string units
    }
```

## Entitäten – Rollen

- **DAILY_METRIC** – die rohe tägliche Mess-Zeitreihe (Körper, Ernährung aggregiert, Bewegung,
  Erholung, Vitalwerte). Quelle der Wahrheit für alle Modelle.
- **MEAL / MEAL_ITEM / FOOD** – granulare Ernährung aus Foto/Barcode/OCR; aggregiert in
  `DAILY_METRIC.calorieIntake` etc.
- **WORKOUT** – Einzeltrainings inkl. Trainingsstress (Load) für Belastungs-/Erholungsmodell.
- **BODY_MODEL_SNAPSHOT** – das **gelernte** Modell pro Tag: personalisierter TDEE mit
  Konfidenzintervall, Anteil Fett/Muskel an Gewichtsänderung, individuelle Wasserreaktion auf
  Kohlenhydrate, Schlafeffekt, Stichprobengröße. Wird täglich neu berechnet.
- **FORECAST / SIMULATION** – aus dem Body-Model abgeleitete Vorhersagen bzw. Szenarien.
- **COACH_REPORT** – täglicher, begründeter Bericht (LLM oder lokale Heuristik).
- **DATA_SOURCE / AI_PROVIDER / SETTINGS** – Konfiguration der austauschbaren Infrastruktur.

## Versionierung & Migration

Jeder Datensatz trägt implizit ein Schema; beim Laden migriert der Repository-Adapter alte
Strukturen vorwärts (additiv, nie destruktiv). MVP-Felder sind optional, damit Teil-Erfassung
möglich bleibt.
