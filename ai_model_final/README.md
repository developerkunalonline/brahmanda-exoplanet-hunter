# 🤖 Brahmanda — AI Exoplanet Prediction Model

> XGBoost classifier trained on NASA Kepler photometric data to identify real exoplanets vs false positives with 92%+ accuracy.

---

## 📋 Table of Contents

- [Overview](#overview)
- [How It Works](#how-it-works)
- [Input Features](#input-features)
- [Planet Classification](#planet-classification)
- [Model Performance](#model-performance)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Training the Model](#training-the-model)
- [Running the Inference API](#running-the-inference-api)
- [API Reference](#api-reference)

---

## Overview

This module contains:

1. **`train_model.py`** — Full training pipeline: loads NASA CSV → imputes missing values → scales features → trains XGBoost → saves artifacts
2. **`app.py`** — Flask inference microservice that lazy-loads saved artifacts and serves predictions via `/predict`
3. **`artifacts/`** — Pre-trained model and preprocessor files (joblib)
4. **`src/utils.py`** — Feature column definitions and planet type classification logic

The model is consumed by the main backend via `POST /api/v1/predictions/predict`, which proxies requests to this service.

---

## How It Works

```
Input (16 features)
       │
       ▼
  SimpleImputer          ← fills missing values with per-feature median
       │
       ▼
  StandardScaler         ← zero-mean, unit-variance normalization
       │
       ▼
  XGBoostClassifier      ← n_estimators=500, lr=0.05, max_depth=6
       │
       ▼
  Probability Score      ← P(CONFIRMED) → isExoplanet + confidence
       │
       ▼
  Planet Type Lookup     ← based on koi_prad (Earth radii)
```

**Training labels:**
- `CONFIRMED` → `1` (positive class)
- `FALSE POSITIVE` → `0` (negative class)
- `CANDIDATE` rows are excluded from training

**Train/test split:** 80/20 stratified by label.

---

## Input Features

All 16 features are standard NASA Kepler photometric measurements:

| Feature | Description |
|---|---|
| `koi_period` | Orbital period (days) |
| `koi_time0bk` | Transit epoch (BKJD) |
| `koi_impact` | Impact parameter |
| `koi_duration` | Transit duration (hours) |
| `koi_depth` | Transit depth (ppm) |
| `koi_prad` | Planet radius (Earth radii) |
| `koi_teq` | Equilibrium temperature (K) |
| `koi_insol` | Insolation flux (Earth flux) |
| `koi_model_snr` | Transit signal-to-noise ratio |
| `koi_steff` | Stellar effective temperature (K) |
| `koi_slogg` | Stellar surface gravity (log g) |
| `koi_srad` | Stellar radius (solar radii) |
| `ra` | Right ascension (degrees) |
| `dec` | Declination (degrees) |
| `koi_kepmag` | Kepler band magnitude |

Missing values are imputed with the training-set median.

---

## Planet Classification

After prediction, the planet radius (`koi_prad`) determines the **planet type**:

| Radius (Earth radii) | Planet Type |
|---|---|
| < 0.5 | Sub-Earth |
| 0.5 – 1.25 | Earth-sized |
| 1.25 – 4.0 | Super-Earth / Mini-Neptune |
| 4.0 – 6.0 | Neptune-like |
| 6.0 – 15.0 | Gas Giant |
| > 15.0 | Super-Jupiter |

---

## Model Performance

Trained on the full NASA Kepler KOI dataset (excluding CANDIDATE rows):

| Metric | Value |
|---|---|
| Algorithm | XGBoost |
| Accuracy | ~92% |
| n_estimators | 500 |
| learning_rate | 0.05 |
| max_depth | 6 |
| Train/Test split | 80/20 stratified |
| Preprocessing | MedianImputer + StandardScaler |

---

## Project Structure

```
ai_model_final/
├── app.py                  # Flask inference API (port 5000)
├── train_model.py          # Training pipeline with CLI args
├── test_prediction.py      # Quick smoke test for /predict
├── requirements.txt
├── artifacts/              # Saved model artifacts (gitignored)
│   ├── exoplanet_model.joblib    # Trained XGBoost classifier
│   ├── imputer.joblib            # Fitted SimpleImputer
│   ├── scaler.joblib             # Fitted StandardScaler
│   └── feature_columns.joblib   # Ordered list of feature names
├── data/
│   └── NASA Exoplanet 2.csv     # Training dataset
└── src/
    ├── __init__.py
    └── utils.py            # FEATURE_COLUMNS list, get_planet_type()
```

---

## Installation

```bash
cd ai_model_final

# Create virtual environment
python -m venv venv
source venv/bin/activate     # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

**Dependencies:**
| Package | Version |
|---|---|
| pandas | 2.2.2 |
| scikit-learn | 1.5.2 |
| xgboost | 2.1.1 |
| flask | 3.0.3 |
| joblib | 1.4.2 |
| numpy | 1.26.4 |

---

## Training the Model

```bash
python train_model.py --data "data/NASA Exoplanet 2.csv" --artifacts artifacts
```

This will:
1. Load and clean the CSV
2. Filter to `CONFIRMED` and `FALSE POSITIVE` rows only
3. Fit `SimpleImputer` (median strategy) on training features
4. Fit `StandardScaler` on imputed training data
5. Train `XGBoostClassifier`
6. Evaluate on held-out test set and print classification report
7. Save all 4 artifacts to `artifacts/`

---

## Running the Inference API

```bash
python app.py
```

The Flask server starts on **`http://localhost:5000`**.

Artifacts are lazy-loaded on the first request. The app will fail gracefully if artifacts are missing (run training first).

---

## API Reference

### `POST /predict`

Classify a planetary candidate as exoplanet or false positive.

**Request body:**
```json
{
  "candidateIdentifier": "My Candidate",
  "koi_period": 35.5,
  "koi_time0bk": 135.6,
  "koi_impact": 0.6,
  "koi_duration": 7.3,
  "koi_depth": 1550.2,
  "koi_prad": 2.24,
  "koi_teq": 793,
  "koi_insol": 250.5,
  "koi_model_snr": 12.7,
  "koi_steff": 5400,
  "koi_slogg": 4.3,
  "koi_srad": 0.9,
  "ra": 290.12,
  "dec": 44.21,
  "koi_kepmag": 14.5
}
```

**Response `200`:**
```json
{
  "candidateIdentifier": "My Candidate",
  "isExoplanet": true,
  "confidence": 0.9213,
  "details": {
    "planetType": "Super-Earth / Mini-Neptune",
    "radiusEarth": 2.24,
    "orbitalPeriodDays": 35.5,
    "equilibriumTempKelvin": 793,
    "planetName": null
  }
}
```

**Response `400`:**
```json
{ "error": "Missing required feature: koi_period" }
```

**Response `503`:**
```json
{ "error": "Model artifacts not loaded. Run training first." }
```
