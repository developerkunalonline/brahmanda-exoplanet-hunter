# ⚙️ Brahmanda — Backend API

> Flask REST API powering authentication, dataset access, and AI prediction history for the Brahmanda exoplanet platform.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Installation & Running](#installation--running)
- [API Reference](#api-reference)
  - [Authentication](#authentication)
  - [Datasets](#datasets)
  - [Predictions](#predictions)
- [Database Schema](#database-schema)
- [Authentication Flow](#authentication-flow)
- [Error Handling](#error-handling)

---

## Overview

The backend is a **Flask 3** REST API that serves as the central hub for:

- **User authentication** (JWT-based signup/login)
- **Dataset serving** — paginated access to Kepler and TESS NASA datasets stored in MongoDB
- **Prediction proxy** — forwards inference requests to the AI model service and persists history
- **Search** — cross-dataset search across Kepler and TESS collections

All protected routes require a `Bearer` token in the `Authorization` header.

---

## Tech Stack

| Package | Version | Purpose |
|---|---|---|
| Flask | 3.0.0 | Web framework |
| Flask-CORS | 4.0.0 | Cross-origin requests |
| PyMongo | 4.6.0 | MongoDB driver |
| PyJWT | 2.8.0 | JWT token generation/validation |
| bcrypt | 4.1.2 | Password hashing |
| Marshmallow | 3.20.1 | Request schema validation |
| email-validator | 2.1.0 | Email format validation |
| python-dotenv | 1.0.0 | Environment variable loading |
| requests | 2.31.0 | HTTP calls to AI model service |
| gunicorn | 21.2.0 | Production WSGI server |

---

## Project Structure

```
backend/
├── app/
│   ├── __init__.py          # App factory, CORS, blueprint registration
│   ├── config.py            # Configuration from environment variables
│   ├── database.py          # MongoDB connection management
│   ├── models/
│   │   ├── user.py          # User model (find, save, auth)
│   │   └── prediction.py    # Prediction model (save, query history)
│   ├── routes/
│   │   ├── auth.py          # /api/v1/auth/*
│   │   ├── datasets.py      # /api/v1/datasets/*
│   │   └── predictions.py   # /api/v1/predictions/*
│   └── utils/
│       └── auth.py          # JWT generate/decode, token_required decorator
├── run.py                   # Entry point
├── requirements.txt
└── .env                     # (not committed)
```

---

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Flask
SECRET_KEY=your-flask-secret-key

# MongoDB
MONGODB_URL=mongodb://localhost:27017/exoplanet_research

# JWT
JWT_SECRET_KEY=your-jwt-secret-key

# AI Model Service
ML_API_URL=http://localhost:5000/predict
ML_API_TIMEOUT=30
ML_API_KEY=                        # optional
USE_FALLBACK_PREDICTIONS=False     # set True to use built-in fallback when AI service is down
```

---

## Installation & Running

### Development

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and fill environment file
cp .env.example .env

# Start server (default port 8000)
python run.py
```

### Production

```bash
gunicorn -w 4 -b 0.0.0.0:8000 "app:create_app()"
```

---

## API Reference

**Base URL:** `http://localhost:8000/api/v1`

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

---

### Authentication

#### `POST /auth/signup`
Register a new user.

**Request body:**
```json
{
  "username": "explorer",
  "email": "explorer@example.com",
  "password": "securepass123"
}
```

**Response `201`:**
```json
{
  "message": "User created successfully",
  "user": { "id": "...", "username": "explorer", "email": "..." },
  "access_token": "<jwt>",
  "token_type": "Bearer"
}
```

| Code | Reason |
|---|---|
| `400` | Missing/invalid fields |
| `409` | Email or username already taken |

---

#### `POST /auth/login`
Authenticate and receive a JWT. Accepts `application/json` and `application/x-www-form-urlencoded`.

**Request body:**
```json
{ "email": "explorer@example.com", "password": "securepass123" }
```

**Response `200`:**
```json
{ "access_token": "<jwt>", "token_type": "Bearer", "user": { "id": "...", "username": "explorer", "email": "..." } }
```

| Code | Reason |
|---|---|
| `401` | Invalid email or password |

---

#### `GET /auth/users/me` �
Get the currently authenticated user's profile.

**Response `200`:**
```json
{ "id": "...", "username": "explorer", "email": "explorer@example.com", "created_at": "2026-02-27T00:00:00" }
```

---

### Datasets

All dataset endpoints are protected 🔒.

**Pagination parameters:**

| Param | Default | Max | Description |
|---|---|---|---|
| `page` | 1 | — | Page number |
| `limit` | 12 | **50** | Items per page |

---

#### `GET /datasets/kepler` 🔒
Paginated Kepler Objects of Interest.

**Response `200`:**
```json
{
  "data": [{ "_id": "...", "kepid": 10797460, "kepoi_name": "K00752.01", "kepler_name": "Kepler-227 b", "koi_disposition": "CONFIRMED", "koi_period": 9.488 }],
  "pagination": { "page": 1, "limit": 12, "total_items": 9791, "total_pages": 816, "has_next": true, "has_prev": false },
  "dataset_info": { "name": "Kepler Objects of Interest", "source": "NASA Exoplanet Archive" }
}
```

#### `GET /datasets/kepler/:id` �
Single Kepler object by MongoDB `_id`.

**Response `200`:** `{ "data": { "_id": "...", ... }, "dataset_info": { ... } }`

Errors: `400` invalid ID, `404` not found

---

#### `GET /datasets/tess` 🔒
Paginated TESS Objects of Interest. Extra params: `disposition`, `min_period`.

#### `GET /datasets/tess/:id` 🔒
Single TESS object. Key fields: `toi`, `tid`, `tfopwg_disp`, `pl_orbper`.

---

#### `GET /datasets/search` 🔒
Cross-dataset full-text search.

**Query params:** `query` (required)

**Response `200`:**
```json
{
  "query": "Kepler-227",
  "results": { "kepler": [...], "tess": [...] },
  "total_found": { "kepler": 1, "tess": 0, "combined": 1 }
}
```

#### `GET /datasets/stats` 🔒
Aggregate counts and disposition breakdown for Kepler, TESS, and combined.

---

### Predictions

#### `POST /predictions/predict` 🔒
Run an exoplanet prediction through the AI model service.

**Request body (16 NASA photometric features):**
```json
{
  "customIdentifier": "My Candidate 1",
  "koi_period": 35.5, "koi_time0bk": 135.6, "koi_impact": 0.6,
  "koi_duration": 7.3, "koi_depth": 1550.2, "koi_prad": 2.24,
  "koi_teq": 793, "koi_insol": 250.5, "koi_model_snr": 12.7,
  "koi_steff": 5400, "koi_slogg": 4.3, "koi_srad": 0.9,
  "ra": 290.12, "dec": 44.21, "koi_kepmag": 14.5
}
```

**Response `200`:**
```json
{
  "message": "Prediction completed successfully",
  "prediction_id": "...",
  "prediction": {
    "candidateIdentifier": "My Candidate 1",
    "isExoplanet": true,
    "confidence": 0.9213,
    "details": {
      "planetType": "Super-Earth / Mini-Neptune",
      "radiusEarth": 2.24,
      "orbitalPeriodDays": 35.5,
      "equilibriumTempKelvin": 793
    }
  }
}
```

| Code | Reason |
|---|---|
| `400` | Validation error |
| `408` | ML service timeout |
| `503` | ML service unreachable |

#### `GET /predictions/history` 🔒
User's prediction history. Params: `page`, `limit` (max 50).

#### `GET /predictions/stats` 🔒
User's aggregate stats: total predictions, confirmed count, average confidence, type distribution.

---

## Database Schema

### `users`
```json
{ "_id": ObjectId, "username": String, "email": String, "password_hash": String, "created_at": Date }
```
Unique indexes on `email` and `username`.

### `predictions`
```json
{ "_id": ObjectId, "user_id": ObjectId, "request_data": Object, "response_data": Object, "created_at": Date }
```

### `kepler_dataset`
Raw NASA KOI data. Key fields: `kepoi_name`, `kepler_name`, `koi_disposition`, `koi_period`, `kepid`, plus 100+ photometric columns.

### `tess_dataset`
Raw NASA TOI data. Key fields: `toi`, `tid`, `tfopwg_disp`, `pl_orbper`.

---

## Authentication Flow

```
Client                              Backend
  │                                   │
  ├── POST /auth/login ─────────────▶ │
  │                                   ├─ Verify password (bcrypt)
  │                                   ├─ Generate JWT (24h expiry)
  │◀── { access_token } ──────────── │
  │                                   │
  ├── GET /auth/users/me ───────────▶ │
  │   Authorization: Bearer <jwt>     ├─ Decode & validate JWT
  │                                   ├─ Lookup user by ID in MongoDB
  │◀── { user object } ─────────────  │
```

JWT payload: `{ "user_id": "...", "iat": ..., "exp": ... }` (24-hour expiry)

---

## Error Handling

All errors return:
```json
{ "message": "Human-readable description", "error": "technical detail" }
```

| Code | Meaning |
|---|---|
| `400` | Validation error / bad request |
| `401` | Missing/invalid token or wrong credentials |
| `403` | Forbidden — resource belongs to another user |
| `404` | Resource not found |
| `408` | ML service timeout |
| `409` | Conflict (duplicate user) |
| `500` | Internal server error |
| `503` | ML service unreachable |
