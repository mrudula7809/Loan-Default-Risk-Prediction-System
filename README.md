# AI Credit Risk Assessment System

## Problem Statement
Financial institutions need to evaluate the likelihood of borrower default before approving loans.
This project uses machine learning and explainable AI to classify applicants into risk categories and provide decision support.

## DataSet
External CIBI;-style loan datset(Source:Kaggle)

## Features
✔ Loan Risk Prediction

✔ Explainable AI (SHAP)

✔ Risk Categorization

✔ Recommendation Engine

✔ FastAPI Backend

✔ Interactive API Docs

## Model Used 
Random Forest Classifier
## Explainability
SHAP(SHapley Additive Explanations)
## Model Performance

Use your actual metrics:

Accuracy=99.46%

Cross Validation Mean=98.30%

## Tech Stack
- Python
- Scikit-learn
- Pandas, NumPy
- Streamlit (UI)
- Joblib (model saving)

## Project Structure
User Input
      ↓
Validation Layer
      ↓
Random Forest Model
      ↓
SHAP Explainability
      ↓
Decision Engine
      ↓
FastAPI
      ↓
Frontend Dashboard