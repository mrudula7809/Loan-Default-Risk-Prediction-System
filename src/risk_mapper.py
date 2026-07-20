# src/risk_mapper.py

RISK_LABELS = {
    "P1": "Very Low Risk",
    "P2": "Low Risk",
    "P3": "Medium Risk",
    "P4": "High Risk"
}

RECOMMENDATIONS = {
    "P1": "APPROVE",
    "P2": "APPROVE",
    "P3": "MANUAL REVIEW",
    "P4": "REJECT"
}


def get_risk_label(prediction):
    return RISK_LABELS.get(prediction, "UNKNOWN")


def get_recommendation(prediction):
    return RECOMMENDATIONS.get(prediction, "UNKNOWN")