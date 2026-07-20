# AI-Powered Loan Risk Assessment System

An end-to-end credit risk assessment platform that uses machine learning to predict the likelihood of loan default and explains each prediction in plain language using SHAP (SHapley Additive Explanations).

The system is built on a **FastAPI** backend, a **Next.js** frontend, and a **Random Forest** classifier, giving financial institutions both accurate risk scores and the reasoning behind them.

---

## Overview

Lenders need more than a risk score — they need to understand what's driving it. Many credit models operate as black boxes, offering a prediction with no insight into the underlying factors. This project closes that gap by pairing a high-performing classification model with an explainability layer, so every prediction comes with a clear, interpretable rationale.

---

## Key Features

- AI-driven loan default risk prediction
- Prediction explanations powered by SHAP
- Plain-language summaries of key risk drivers
- Four-tier risk classification (P1–P4)
- Confidence scoring for each prediction
- Automated loan approval recommendations
- RESTful API built with FastAPI
- Interactive dashboard built with Next.js
- Input validation to catch malformed or missing data

---

## Model Overview

**Algorithm:** Random Forest Classifier

Each borrower is assigned to one of four risk tiers:

| Category | Risk Level    |
|----------|---------------|
| P1       | Very Low Risk |
| P2       | Low Risk      |
| P3       | Medium Risk   |
| P4       | High Risk     |

### Performance

| Metric                       | Value  |
|-------------------------------|-------:|
| Accuracy                      | 99.46% |
| Mean Cross-Validation Score    | 98.30% |

---

## Explainability with SHAP

Rather than returning a bare risk label, the system uses SHAP to surface the specific factors driving each prediction and translates them into readable statements. For example:

- A strong credit score contributed to a lower predicted risk.
- A long, healthy tradeline history supported a favorable risk profile.
- A solid number of standard credit accounts helped reduce the overall risk score.

This makes the model's reasoning auditable and easier to communicate to both credit teams and applicants.

---

## Architecture

```text
User Input
    │
    ▼
Input Validation
    │
    ▼
Random Forest Model
    │
    ▼
SHAP Explainability Layer
    │
    ▼
Recommendation Engine
    │
    ▼
FastAPI Backend
    │
    ▼
Next.js Dashboard
```

---

## Tech Stack

**Backend**
- Python
- FastAPI
- Scikit-learn
- SHAP
- Pandas / NumPy
- Joblib

**Frontend**
- Next.js
- TypeScript
- React

**Machine Learning**
- Random Forest Classifier

---

## Project Structure

```text
api/                  # FastAPI application
src/                  # Core application logic
models/               # Trained model artifacts
loan-risk-frontend/   # Next.js frontend application
tests/                # Test suite
requirements.txt      # Python dependencies
README.md
```

---

## Getting Started

### Backend

```bash
pip install -r requirements.txt
uvicorn api.app:app --reload
```

### Frontend

```bash
cd loan-risk-frontend
npm install
npm run dev
```
