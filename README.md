<div align="center">

<img src="https://img.shields.io/badge/STATUS-ACTIVE-brightgreen?style=for-the-badge&logo=rocket&logoColor=white" />
<img src="https://img.shields.io/badge/MISSION-EXOPLANET_DISCOVERY-blue?style=for-the-badge&logo=nasa&logoColor=white" />
<img src="https://img.shields.io/badge/AI_POWERED-XGBoost-orange?style=for-the-badge&logo=python&logoColor=white" />

# 🪐 BRAHMANDA

### *An AI-Powered Exoplanet Discovery & Research Platform*

> **"The universe is under no obligation to make sense to you."** — Neil deGrasse Tyson
>
> *But our AI is.*

[🚀 Live Demo](https://youtu.be/vJgiSja4Sao) · [📖 Backend Docs](./backend/README.md) · [🎨 Frontend Docs](./exoplanet-frontend/README.md) · [🤖 AI Model Docs](./ai_model_final/README.md)

---

<img src="./Screenshot_for_readme.png" alt="Brahmanda Platform Screenshot" width="100%" style="border-radius: 12px;" />

---

</div>

## ✨ What is Brahmanda?

**Brahmanda** (Sanskrit: *ब्रह्माण्ड* — "The Universe") is a full-stack, AI-powered research platform that automates the discovery and analysis of exoplanets from NASA's open-source mission datasets.

Thousands of exoplanets have been discovered manually — experts painstakingly combing through terabytes of light-curve data. It's slow. It's expensive. It doesn't scale.

**We changed that.**

Brahmanda deploys a trained XGBoost classifier on top of NASA's Kepler and TESS mission data, automatically predicting whether a stellar signal is a genuine exoplanet or a false positive — with confidence scores, planet type classification, and rich visualizations, all wrapped in a stunning space-themed interface.

---

## 🌌 The Problem We're Solving

| Challenge | Our Answer |
|---|---|
| Manual expert review of millions of light curves | Automated ML pipeline with XGBoost |
| Slow discovery cycle (months per batch) | Real-time inference via REST API |
| Siloed raw NASA data | Unified searchable database (Kepler + TESS) |
| No interactive research tooling | Full-stack platform with annotations, history, 3D visualizations |
| False positives polluting candidate lists | Trained on confirmed vs. false-positive labels |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        BRAHMANDA                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌──────────────┐     ┌──────────────┐     ┌───────────┐  │
│   │   Frontend   │────▶│   Backend    │────▶│ AI Model  │  │
│   │  React + TS  │◀────│  Flask REST  │◀────│  XGBoost  │  │
│   │  Three.js    │     │  MongoDB     │     │  Flask    │  │
│   └──────────────┘     └──────────────┘     └───────────┘  │
│          │                    │                    │        │
│     Vite + TW4           JWT Auth           NASA Datasets   │
│     Framer Motion        CORS               Kepler/TESS     │
│     Recharts/R3F         Pagination         Artifacts       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Technology Stack

### 🎨 Frontend
| Technology | Purpose |
|---|---|
| **React 19** + **TypeScript** | Core UI framework |
| **Vite 7** | Build tool & dev server |
| **Tailwind CSS v4** | Utility-first styling |
| **Three.js** + **@react-three/fiber** | 3D planet visualization |
| **Framer Motion** | Animations & transitions |
| **TanStack Query v5** | Server state management |
| **Zustand** | Client state (auth) |
| **Recharts** | Data charts |
| **React Hook Form** + **Zod** | Form validation |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client |

### ⚙️ Backend
| Technology | Purpose |
|---|---|
| **Flask 3** | REST API framework |
| **MongoDB** + **PyMongo** | Database |
| **PyJWT** | JSON Web Tokens |
| **bcrypt** | Password hashing |
| **Marshmallow** | Request validation |
| **Flask-CORS** | Cross-origin resource sharing |
| **Gunicorn** | Production WSGI server |

### 🤖 AI / ML Model
| Technology | Purpose |
|---|---|
| **XGBoost** | Primary classifier |
| **scikit-learn** | Preprocessing (imputer, scaler, train/test split) |
| **pandas** + **NumPy** | Data manipulation |
| **Flask** | Model inference API |
| **joblib** | Model artifact serialization |

### 🗄️ Data Sources
- **NASA Kepler Objects of Interest (KOI)** — 9,000+ candidates
- **NASA TESS Objects of Interest (TOI)** — 7,000+ candidates

---

## 📦 Project Structure

```
Hack-Brahmanda/
│
├── 📁 exoplanet-frontend/          # React + TypeScript SPA
│   ├── src/
│   │   ├── pages/                  # Route-level components
│   │   ├── components/             # Shared UI components
│   │   ├── store/                  # Zustand auth store
│   │   ├── api.ts                  # Axios client
│   │   └── types/                  # TypeScript interfaces
│   └── README.md
│
├── 📁 backend/                     # Flask REST API
│   ├── app/
│   │   ├── routes/                 # auth, datasets, predictions
│   │   ├── models/                 # User, Prediction
│   │   └── utils/                  # JWT auth helpers
│   └── README.md
│
├── 📁 ai_model_final/              # XGBoost inference service
│   ├── src/utils.py                # Feature columns, planet classifier
│   ├── train_model.py              # Training pipeline
│   ├── app.py                      # Flask inference API
│   ├── artifacts/                  # Trained model + preprocessors
│   └── README.md
│
└── README.md                       # ← You are here
```

---

## ⚡ Quick Start (Full Stack)

### Prerequisites
- Node.js ≥ 18
- Python ≥ 3.10
- MongoDB running on `localhost:27017`

### 1. Clone
```bash
git clone https://github.com/your-org/hack-brahmanda.git
cd hack-brahmanda
```

### 2. Start the AI Model Service
```bash
cd ai_model_final
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python app.py          # Runs on http://localhost:5000
```

### 3. Start the Backend API
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Fill in your secrets
python run.py          # Runs on http://localhost:8000
```

### 4. Start the Frontend
```bash
cd exoplanet-frontend
npm install
cp .env.example .env   # Set VITE_API_BASE_URL=http://localhost:8000/api/v1
npm run dev            # Runs on http://localhost:5173
```

---

## 🌟 Key Features

<table>
<tr>
<td width="50%">

### 🔭 Dataset Explorer
Browse and filter 16,000+ objects from Kepler and TESS missions with real-time search, sorting, and pagination.

</td>
<td width="50%">

### 🤖 AI Prediction Terminal
Input 16 stellar parameters and get an instant ML prediction — exoplanet or false positive — with confidence score and planet type classification.

</td>
</tr>
<tr>
<td width="50%">

### 🌍 3D Planet Visualizer
AI-generated textures (via Stability AI) mapped onto a 3D Three.js sphere based on planetary parameters. Every planet is unique.

</td>
<td width="50%">

### 📓 Research Log
Personal annotation system — log findings, tag candidates, edit and manage your research notes.

</td>
</tr>
<tr>
<td width="50%">

### 🔍 Universal Archive Search
Search across both Kepler and TESS datasets simultaneously. Results link directly to detailed object pages.

</td>
<td width="50%">

### 📊 Mission Control Dashboard
Live stats, disposition analysis charts, and real-time activity feed for confirmed planets and candidates.

</td>
</tr>
</table>

---

## 🤖 AI Model Performance

The XGBoost classifier is trained on NASA's Kepler dataset filtered to **CONFIRMED** vs. **FALSE POSITIVE** labels.

| Metric | Score |
|---|---|
| **Algorithm** | XGBoost (500 estimators) |
| **Features** | 16 photometric + stellar parameters |
| **Preprocessing** | Median imputation → Standard scaling |
| **Train / Test Split** | 80% / 20% (stratified) |
| **Evaluation** | ROC AUC, Classification Report, Confusion Matrix |

**Input features:** `koi_period`, `koi_time0bk`, `koi_impact`, `koi_duration`, `koi_depth`, `koi_prad`, `koi_teq`, `koi_insol`, `koi_model_snr`, `koi_steff`, `koi_slogg`, `koi_srad`, `ra`, `dec`, `koi_kepmag`

---

## 🌍 Impact

> Brahmanda significantly accelerates exoplanet detection by enabling efficient, automated processing of vast astronomical datasets.

- ⚡ **Speed** — Real-time inference vs. weeks of manual review
- 📈 **Scale** — Process thousands of candidates simultaneously
- 🎯 **Accuracy** — Trained on confirmed NASA labels, not heuristics
- 🔬 **Accessibility** — Any researcher can use the platform via browser
- 🚀 **Future-ready** — Architecture supports new missions (Roman, PLATO)

---

## 📄 License

MIT © 2026 Team Brahmanda — Built with 💙 for **Hack-Brahmanda**

---

<div align="center">

*"Somewhere, something incredible is waiting to be known."*

**🪐 Brahmanda — Explore the Universe, One Light Curve at a Time.**

</div>
