# src/explain.py
"""
Generates human-readable explanations for a credit risk prediction.

Hybrid approach:
    Random Forest -> Prediction
    SHAP          -> Top contributing features (with direction/magnitude)
    explain.py    -> Turns those features into polished, rule-based sentences

generate_explanation() no longer guesses what mattered by re-deriving
thresholds from raw data. Instead it trusts the `top_factors` passed in
from SHAP (which already know what mattered and whether it helped or
hurt) and just turns each one into a readable sentence using templates.
"""

# Each feature maps to a function that takes (value, shap_value) and
# returns a sentence. Keeping templates as functions (rather than plain
# strings) lets a single feature describe itself differently depending
# on its actual value, while still keeping the "did it help or hurt"
# decision driven by SHAP, not by re-implementing business rules here.

def _credit_score_template(value, shap_value):
    if shap_value < 0:
        return "Low credit score significantly increased the predicted risk."
    return "Strong credit score significantly reduced the predicted risk."


def _enq_l3m_template(value, shap_value):
    if shap_value > 0:
        return "Multiple recent credit enquiries suggest active borrowing behaviour."
    return "Few recent credit enquiries supported a lower risk profile."


def _enq_l6m_template(value, shap_value):
    if shap_value > 0:
        return "Frequent borrowing activity over the last 6 months increased risk."
    return "Limited borrowing activity over the last 6 months reduced risk."


def _age_template(value, shap_value):
    if shap_value > 0:
        return "Limited credit history (younger applicant) increased uncertainty."
    return "Established credit history supported a lower risk assessment."


def _cc_utilization_template(value, shap_value):
    if shap_value > 0:
        return "High credit card utilization indicates an elevated debt burden."
    return "Low credit card utilization reflects responsible credit usage."


def _pl_utilization_template(value, shap_value):
    if shap_value > 0:
        return "High personal loan utilization increased the predicted risk."
    return "Low personal loan utilization supported a lower risk profile."


def _max_delinquency_template(value, shap_value):
    if shap_value > 0:
        return "A history of delinquency increased the predicted risk."
    return "No significant history of delinquency supported a lower risk profile."


def _recent_deliq_template(value, shap_value):
    if shap_value > 0:
        return "Recent delinquency activity increased the predicted risk."
    return "No recent delinquency activity supported a lower risk profile."


def _net_income_template(value, shap_value):
    if shap_value > 0:
        return "Higher net monthly income supported a lower risk profile."
    return "Lower net monthly income increased the predicted risk."


def _tenure_template(value, shap_value):
    if shap_value > 0:
        return "Longer tenure with current employer supported a lower risk profile."
    return "Shorter tenure with current employer increased uncertainty."


def _active_tls_template(value,effect):
    if effect=="Increased Risk":
        return "A high share of active tradelines increased the predicted risk."
    return "A healthy tradeline history supported a lower risk profile."

def _num_std_template(value, effect):
    if effect == "Increased Risk":
        return "A low number of standard credit accounts increased the predicted risk."
    return "A healthy number of standard credit accounts reduced the predicted risk."

# Maps each feature name (as it appears in SHAP output) to its template.
FEATURE_TEMPLATES = {
    "Credit_Score": _credit_score_template,
    "enq_L3m": _enq_l3m_template,
    "enq_L6m": _enq_l6m_template,
    "AGE": _age_template,
    "CC_utilization": _cc_utilization_template,
    "PL_utilization": _pl_utilization_template,
    "max_delinquency_level": _max_delinquency_template,
    "recent_level_of_deliq": _recent_deliq_template,
    "NETMONTHLYINCOME": _net_income_template,
    "Time_With_Curr_Empr": _tenure_template,
    "pct_of_active_TLs_ever": _active_tls_template,
    "num_std": _num_std_template
}

# Fallback for any feature that doesn't have a dedicated template yet
# (keeps the explainer from silently dropping a top SHAP feature).
def _generic_template(feature_name, value, shap_value):
    direction = "increased" if shap_value > 0 else "reduced"
    label = feature_name.replace("_", " ")
    return f"{label} {direction} the predicted risk."


def generate_explanation(applicant_data, top_factors, prediction, max_reasons=3):
    """
    Build a human-readable explanation for a single prediction.

    Args:
        applicant_data: dict of the applicant's raw input features.
        top_factors: list of the most influential features from SHAP,
            ordered by importance (most important first). Each item is
            expected to be either a dict like
                {"feature": "Credit_Score", "shap_value": -0.42}
            or a (feature_name, shap_value) tuple.
        prediction: the model's predicted label, e.g. "High Risk" or
            "Low Risk" (or whatever your model/encoder produces).
        max_reasons: how many top factors to turn into sentences
            (defaults to 3, matching the example output).

    Returns:
        dict with the prediction and a list of explanation strings:
            {
                "prediction": "High Risk",
                "reasons": [
                    "Low credit score significantly increased the predicted risk.",
                    "Multiple recent credit enquiries suggest active borrowing behaviour.",
                    "High credit card utilization indicates an elevated debt burden.",
                ]
            }
    """
    reasons = []

    for factor in top_factors[:max_reasons]:
        if isinstance(factor, dict):
            feature_name = factor["feature"]
            shap_value = factor["impact"]
        else:
            feature_name, shap_value = factor

        value = applicant_data.get(feature_name)
        template = FEATURE_TEMPLATES.get(feature_name)

        if template is not None:
            reasons.append(template(value, shap_value))
        else:
            reasons.append(_generic_template(feature_name, value, shap_value))

    return {
        "prediction": prediction,
        "reasons": reasons,
    }