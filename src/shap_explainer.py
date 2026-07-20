import joblib
import shap
import pandas as pd

model = joblib.load("models/rf_small.pkl")

explainer = shap.TreeExplainer(model)

important_features = joblib.load("models/important_features.pkl")


def get_top_factors(applicant_data):

    df = pd.DataFrame(
        [applicant_data])[important_features]

    shap_values = explainer.shap_values(df)

    predicted_class = model.predict(df)[0]

    idx = list(model.classes_).index(predicted_class)

    contributions = shap_values[:, :, idx][0]

    feature_importance = list(
        zip(important_features, contributions)
    )

    feature_importance.sort(
    key=lambda x: abs(x[1]),
    reverse=True
)

    top_factors = []

    for feature, impact in feature_importance[:3]:
        if predicted_class == "P1":
          effect = "Reduced Risk" if impact > 0 else "Increased Risk"

        elif predicted_class == "P2":
          effect = "Reduced Risk" if impact > 0 else "Increased Risk"

        elif predicted_class == "P3":
          effect = "Increased Risk" if impact > 0 else "Reduced Risk"

        else:   # P4
          effect = "Increased Risk" if impact > 0 else "Reduced Risk"
        top_factors.append(
            {
                  "feature": feature,
    "impact": abs(round(float(impact),2)),
    "effect": effect
            }
        )

    return top_factors