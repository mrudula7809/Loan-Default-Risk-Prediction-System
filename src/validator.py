# src/validator.py

# Features that must simply be >= 0
NUMERICAL_FEATURES = [
    # Existing
    "Credit_Score",
    "AGE",
    "enq_L3m",
    "enq_L6m",
    "enq_L12m",

    # Delinquency
    "num_times_delinquent",
    "max_delinquency_level",
    "recent_level_of_deliq",

    # Timing
    "time_since_recent_deliquency",
    "time_since_recent_payment",

    # Account quality
    "num_std",

    # Utilization
    "CC_utilization",
    "PL_utilization",

    # Income
    "NETMONTHLYINCOME",
    "Time_With_Curr_Empr",

    # Tradelines
    "pct_of_active_TLs_ever",
]

# Features that need both a lower and an upper bound, beyond the
# generic "cannot be negative" check above.
RANGE_FEATURES = {
    "Credit_Score": (300, 900),
    "CC_utilization": (0, 100),
    "PL_utilization": (0, 100),
    "pct_of_active_TLs_ever": (0, 100),
    "max_delinquency_level": (0, 5),
    "recent_level_of_deliq": (0, 5),
}

# Human-readable labels for error messages
FEATURE_LABELS = {
    "Credit_Score": "Credit Score",
    "CC_utilization": "Credit Card Utilization",
    "PL_utilization": "Personal Loan Utilization",
    "pct_of_active_TLs_ever": "Active Tradelines",
    "max_delinquency_level": "Max Delinquency Level",
    "recent_level_of_deliq": "Recent Level of Delinquency",
}


def validate_inputs(data):
    errors = []

    # Age has its own rule (lower bound only, with a business meaning
    # rather than a plain range), so it stays separate.
    if data["AGE"] < 18:
        errors.append("Applicant must be at least 18 years old.")

    # Generic negative-value check for every numerical feature.
    for feature in NUMERICAL_FEATURES:
        if data[feature] < 0:
            errors.append(f"{feature} cannot be negative.")

    # Upper/lower bound checks for the features that need them.
    for feature, (low, high) in RANGE_FEATURES.items():
        value = data[feature]
        if not (low <= value <= high):
            label = FEATURE_LABELS.get(feature, feature)
            errors.append(f"{label} must be between {low} and {high}.")

    return errors