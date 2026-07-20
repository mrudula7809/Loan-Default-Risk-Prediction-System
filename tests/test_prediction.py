from src.predictor import predict_risk
from src.shap_explainer import get_top_factors
sample_applicant = {
    "Credit_Score": 780,
    "enq_L3m": 0,
    "num_std": 12,
    "num_std_12mts": 8,
    "time_since_recent_enq": 300,
    "enq_L6m": 1,
    "num_std_6mts": 6,
    "pct_of_active_TLs_ever": 80,
    "enq_L12m": 2,
    "AGE": 32
}

result = predict_risk(sample_applicant)

print(result)

print(get_top_factors(sample_applicant))

