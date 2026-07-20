import joblib
import pandas as pd

from src.risk_mapper import (
    get_risk_label,
    get_recommendation
)

MODEL_PATH = "models/rf_small.pkl"
FEATURE_PATH = "models/important_features.pkl"

model = joblib.load(MODEL_PATH)
important_features = joblib.load(FEATURE_PATH)

def predict(request):
    
    values = {
    "Credit_Score": request["Credit_Score"],
    "AGE": request["AGE"],

    "enq_L3m": request["enq_L3m"],
    "enq_L6m": request["enq_L6m"],
    "enq_L12m": request["enq_L12m"],

    "num_times_delinquent": request["num_times_delinquent"],
    "max_delinquency_level": request["max_delinquency_level"],
    "recent_level_of_deliq": request["recent_level_of_deliq"],

    "time_since_recent_deliquency": request["time_since_recent_deliquency"],
    "time_since_recent_payment": request["time_since_recent_payment"],

    "num_std": request["num_std"],

    "CC_utilization": request["CC_utilization"],
    "PL_utilization": request["PL_utilization"],

    "NETMONTHLYINCOME": request["NETMONTHLYINCOME"],
    "Time_With_Curr_Empr": request["Time_With_Curr_Empr"],

    "pct_of_active_TLs_ever": request["pct_of_active_TLs_ever"],
}
    
    input_df = pd.DataFrame([values])[important_features]
    prediction = model.predict(input_df)[0]
    probs = model.predict_proba(input_df)[0]
    confidence = round(max(probs) * 100, 2)

    importance = pd.DataFrame({
    "Feature": important_features,
    "Importance": model.feature_importances_
})
    top3 = (
    importance
    .sort_values("Importance", ascending=False)
    .head(3)
    )
    

    return {
    "risk_category": prediction,
    "risk_label": get_risk_label(prediction),
    "confidence": confidence,
    "recommendation": get_recommendation(prediction),
    
    "top_factors": [
        {
            "feature": row["Feature"],
            "impact": float(row["Importance"])
        }
        for _, row in top3.iterrows()
    ]
}