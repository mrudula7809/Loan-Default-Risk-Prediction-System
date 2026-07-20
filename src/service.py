# src/service.py

from src.predictor import predict
from src.validator import validate_inputs
from src.explain import generate_explanation
from src.shap_explainer import get_top_factors

DISPLAY_NAMES = {
    "Credit_Score": "Credit Score",
    "AGE": "Age",
    "enq_L3m": "Credit Enquiries (Last 3 Months)",
    "enq_L6m": "Credit Enquiries (Last 6 Months)",
    "enq_L12m": "Credit Enquiries (Last 12 Months)",
    "num_times_delinquent": "Times Delinquent",
    "max_delinquency_level": "Maximum Delinquency Level",
    "recent_level_of_deliq": "Recent Delinquency Level",
    "time_since_recent_deliquency": "Days Since Last Delinquency",
    "time_since_recent_payment": "Days Since Last Payment",
    "num_std": "Standard Accounts",
    "CC_utilization": "Credit Card Utilization",
    "PL_utilization": "Personal Loan Utilization",
    "NETMONTHLYINCOME": "Net Monthly Income",
    "Time_With_Curr_Empr": "Employment Duration",
    "pct_of_active_TLs_ever": "Active Tradelines (%)"
}

def analyze_applicant(applicant_data):

    errors = validate_inputs(applicant_data)

    if errors:
        return {
            "success": False,
            "errors": errors
        }

    prediction_result = predict(applicant_data)

    top_factors = get_top_factors(applicant_data)

    top_factors_ui = [
    {
        "feature": DISPLAY_NAMES.get(f["feature"], f["feature"]),
        "impact": f["impact"]
    }
    for f in top_factors
    ]
    
    explanations = generate_explanation(
    applicant_data,
    top_factors,
    prediction_result["risk_label"]
)

    return {
        "success": True,
        "risk_category": prediction_result["risk_category"],
        "risk_label": prediction_result["risk_label"],
        "confidence": prediction_result["confidence"],
        "recommendation": prediction_result["recommendation"],
       "explanations": explanations["reasons"],
        "top_factors": top_factors_ui
    }