from pydantic import BaseModel

class TopFactor(BaseModel):
    feature: str
    impact: float

class PredictionRequest(BaseModel):

    Credit_Score: float
    AGE: float

    enq_L3m: float
    enq_L6m: float
    enq_L12m: float

    num_times_delinquent: float
    max_delinquency_level: float
    recent_level_of_deliq: float

    time_since_recent_deliquency: float
    time_since_recent_payment: float

    num_std: float

    CC_utilization: float
    PL_utilization: float

    NETMONTHLYINCOME: float
    Time_With_Curr_Empr: float

    pct_of_active_TLs_ever: float

class PredictionResponse(BaseModel):
    success: bool
    risk_category: str
    risk_label: str
    confidence: float
    recommendation: str
    explanations: list[str]
    top_factors:list[TopFactor]