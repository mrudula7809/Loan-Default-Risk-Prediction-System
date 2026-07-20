"use client";
import { predictRisk } from "../src/lib/api";
import React, { useState } from "react";
import {
  Brain,
  Info,
  Loader2,
  Lightbulb,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from "lucide-react";

// --- Types ---
interface AssessmentData {
  borrowerName: string;
  creditScore: string;
  age: string;
  enquiries3M: string;
  enquiries6M: string;
  enquiries12M: string;
  numTimesDelinquent: string;
  maxDelinquencyLevel: string;
  recentLevelOfDelinquency: string;
  timeSinceRecentDelinquency: string;
  timeSinceRecentPayment: string;
  ccUtilization: string;
  plUtilization: string;
  stdAccounts: string;
  netMonthlyIncome: string;
  timeWithCurrentEmployer: string;
  activeTradelines: string;
  daysSinceEnquiry: string;
}

interface Prediction {
  risk_label: string;
  risk_category: string;
  confidence: number;
  recommendation: string;
  explanations?: string[];
  top_factors?: Array<{
    feature: string;
    impact: number;
    effect?: string;
  }>;
}

// The predict endpoint can also return a validation-failure shape instead
// of a full prediction, e.g. { success: false, errors: ["..."] }
interface PredictResponse extends Prediction {
  success?: boolean;
  errors?: string[];
}

interface PredictPayload {
  Credit_Score: number;
  AGE: number;
  enq_L3m: number;
  enq_L6m: number;
  enq_L12m: number;
  num_std: number;
  pct_of_active_TLs_ever: number;
  num_times_delinquent: number;
  max_delinquency_level: number;
  recent_level_of_deliq: number;
  time_since_recent_deliquency: number;
  time_since_recent_payment: number;
  CC_utilization: number;
  PL_utilization: number;
  NETMONTHLYINCOME: number;
  Time_With_Curr_Empr: number;

}

const initialData: AssessmentData = {
  borrowerName: "",
  creditScore: "",
  age: "",
  enquiries3M: "",
  enquiries6M: "",
  enquiries12M: "",
  stdAccounts: "",
  numTimesDelinquent: "",
  maxDelinquencyLevel: "",
  recentLevelOfDelinquency: "",
  timeSinceRecentDelinquency: "",
  timeSinceRecentPayment: "",
  ccUtilization: "",
  plUtilization: "",
  netMonthlyIncome: "",
  timeWithCurrentEmployer: "",
  activeTradelines: "",
  daysSinceEnquiry: "",
};

const FIELDS = [
  {
    id: "creditScore",
    label: "Credit Score",
    min: 300,
    max: 900,
    tip: "FICO or equivalent score (300–900 range)",
  },
  {
    id: "age",
    label: "Age",
    min: 18,
    max: 100,
    tip: "Borrower legal age in years",
  },
  {
    id: "enquiries3M",
    label: "Enquiries Last 3M",
    min: 0,
    max: 50,
    tip: "Hard credit pulls in the last 90 days",
  },
  {
    id: "enquiries6M",
    label: "Enquiries Last 6M",
    min: 0,
    max: 100,
    tip: "Hard credit pulls in the last 180 days",
  },
  {
    id: "enquiries12M",
    label: "Enquiries Last 12M",
    min: 0,
    max: 150,
    tip: "Hard credit pulls in the last year",
  },
  {
    id: "stdAccounts",
    label: "Standard Accounts",
    min: 0,
    max: 50,
    tip: "Total active standard credit accounts",
  },
  {
    id: "activeTradelines",
    label: "Active Tradelines %",
    min: 0,
    max: 100,
    tip: "Percentage of credit lines currently active",
  },
  {
    id: "daysSinceEnquiry",
    label: "Days Since Enquiry",
    min: 0,
    max: 9999,
    tip: "Days passed since the last credit enquiry",
  },
  {
    id: "numTimesDelinquent",
    label: "Times Delinquent",
    min: 0,
    max: 50,
    tip: "Number of times the borrower has been delinquent",
  },
  {
    id: "maxDelinquencyLevel",
    label: "Max Delinquency Level",
    min: 0,
    max: 5,
    tip: "Highest level of delinquency recorded (0–5 scale)",  
  },
  {
    id: "recentLevelOfDelinquency",
    label: "Recent Delinquency Level",
    min: 0,
    max: 5,
    tip: "Most recent level of delinquency recorded (0–5 scale)",
  },
  {
    id: "timeSinceRecentDelinquency",
    label: "Days Since Recent Delinquency",
    min: 0,
    max: 9999,
    tip: "Days passed since the most recent delinquency", 
  },
  {
    id: "timeSinceRecentPayment",
    label: "Days Since Recent Payment",
    min: 0,
    max: 9999,
    tip: "Days passed since the most recent payment",
  },
  {
    id: "ccUtilization",
    label: "Credit Card Utilization %",
    min: 0,
    max: 100,
    tip: "Percentage of credit card limit currently used",
  },
  {
    id: "plUtilization",
    label: "Personal Loan Utilization %",
    min: 0,
    max: 100,
    tip: "Percentage of personal loan limit currently used",  
  },
  {
    id: "netMonthlyIncome",
    label: "Net Monthly Income",
    min: 0,
    max: 1000000,
    tip: "Borrower's net monthly income in local currency",
  },
  {
    id: "timeWithCurrentEmployer",
    label: "Time With Current Employer (Months)",
    min: 0,
    max: 600,
    tip: "Duration of employment with current employer in months",      
  }
] as const;

// Maps the raw feature keys returned by the model (top_factors[].feature)
// back to a human label + the form field that holds the actual value entered,
// so explanations can read "Credit Score (760)" instead of just "Credit Score".
const FEATURE_MAP: Record<
  string,
  { label: string; formKey: keyof AssessmentData; suffix?: string }
> = {
  Credit_Score: { label: "Credit Score", formKey: "creditScore" },
  AGE: { label: "Age", formKey: "age" },
  enq_L3m: { label: "Enquiries (3M)", formKey: "enquiries3M" },
  enq_L6m: { label: "Enquiries (6M)", formKey: "enquiries6M" },
  enq_L12m: { label: "Enquiries (12M)", formKey: "enquiries12M" },
  num_std: { label: "Standard Accounts", formKey: "stdAccounts" },
  pct_of_active_TLs_ever: {
    label: "Active Tradelines",
    formKey: "activeTradelines",
    suffix: "%",
  },
  num_times_delinquent: {
    label: "Times Delinquent",
    formKey: "numTimesDelinquent",
  },
  max_delinquency_level: {
    label: "Max Delinquency Level",
    formKey: "maxDelinquencyLevel",
  },
  recent_level_of_deliq: {
    label: "Recent Delinquency Level",
    formKey: "recentLevelOfDelinquency",
  },
  time_since_recent_deliquency: {
    label: "Days Since Recent Delinquency",
    formKey: "timeSinceRecentDelinquency",
  },
  time_since_recent_payment: {
    label: "Days Since Recent Payment",
    formKey: "timeSinceRecentPayment",
  },
  CC_utilization: {
    label: "Credit Card Utilization",
    formKey: "ccUtilization",
    suffix: "%",
  },
  PL_utilization: {
    label: "Personal Loan Utilization",
    formKey: "plUtilization",
    suffix: "%",
  },
  NETMONTHLYINCOME: {
    label: "Net Monthly Income",
    formKey: "netMonthlyIncome",
  },
  Time_With_Curr_Empr: {
    label: "Time With Current Employer",
    formKey: "timeWithCurrentEmployer",
    suffix: " mo",
  },
};

const impactBadgeClass: Record<string, string> = {
  High: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Medium:
    "bg-amber-100  text-amber-700  dark:bg-amber-900/30  dark:text-amber-400",
  Low: "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
};

function getConfidenceInfo(confidence: number) {
  if (confidence >= 80)
    return {
      label: "High Confidence",
      color: "text-green-600",
      description:
        "The model is highly certain about this prediction based on the applicant's credit profile.",
    };

  if (confidence >= 60)
    return {
      label: "Moderate Confidence",
      color: "text-yellow-600",
      description:
        "The prediction is reasonably reliable, though manual review may still be beneficial.",
    };

  return {
    label: "Low Confidence",
    color: "text-red-600",
    description:
      "The model is less certain about this prediction because the applicant profile is less decisive.",
  };
}

const NewAssessment = () => {
  const [formData, setFormData] = useState<AssessmentData>(initialData);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [gaugeOffset, setGaugeOffset] = useState(251);
  const [errors, setErrors] = useState<string[]>([]);

  const isFormValid = FIELDS.every((f) => formData[f.id] !== "");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrediction(null);
    setErrors([]);
    setIsLoading(true);
    try {
      const payload: PredictPayload = {
        Credit_Score: Number(formData.creditScore),
        AGE: Number(formData.age),
        enq_L3m: Number(formData.enquiries3M),
        enq_L6m: Number(formData.enquiries6M),
        enq_L12m: Number(formData.enquiries12M),
        num_std: Number(formData.stdAccounts),
        
        pct_of_active_TLs_ever: Number(formData.activeTradelines),
        num_times_delinquent: Number(formData.numTimesDelinquent),
        max_delinquency_level: Number(formData.maxDelinquencyLevel),
        recent_level_of_deliq: Number(formData.recentLevelOfDelinquency),
        time_since_recent_deliquency: Number(formData.timeSinceRecentDelinquency),
        time_since_recent_payment: Number(formData.timeSinceRecentPayment),
        CC_utilization: Number(formData.ccUtilization),
        PL_utilization: Number(formData.plUtilization),
        NETMONTHLYINCOME: Number(formData.netMonthlyIncome),
        Time_With_Curr_Empr: Number(formData.timeWithCurrentEmployer),
      };
      const result: PredictResponse = await predictRisk(payload);
      console.log("Prediction Result:", result);

      if (result.success === false) {
        setErrors(
          result.errors && result.errors.length > 0
            ? result.errors
            : ["The backend rejected this submission. Please check your inputs."]
        );
        return;
      }

      setPrediction(result);
      setGaugeOffset(251 - (251 * result.confidence) / 100);
    } catch (error) {
      console.error("Prediction Error:", error);
      setErrors(["Could not connect to backend"]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(210,20%,98%)] dark:bg-[hsl(222,47%,6%)] py-12 px-4 transition-colors duration-300">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* ── ZONE A: INPUT PANEL ── */}
        <section className="space-y-6">
          <header className="space-y-1">
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
              New Risk Assessment
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Enter borrower data for AI-powered credit risk analysis
            </p>
          </header>

          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 dark:bg-red-900/20 dark:border-red-800">
              <h3 className="font-semibold text-red-700 dark:text-red-400 mb-2">
                Validation Failed
              </h3>
              <ul className="list-disc list-inside text-red-600 dark:text-red-400">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Borrower Info */}
            <div className="bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6 shadow-sm">
              <label className="text-xs font-semibold tracking-wider text-[#64748B] dark:text-slate-500 uppercase mb-4 block">
                Borrower Info
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="borrowerName"
                  placeholder="e.g. John Doe or APP-2024-001"
                  className="w-full pl-10 pr-4 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                  value={formData.borrowerName}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Credit Parameters */}
            <div className="bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6 shadow-sm">
              <label className="text-xs font-semibold tracking-wider text-[#64748B] dark:text-slate-500 uppercase mb-6 block">
                Credit Parameters
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                {FIELDS.map((field) => (
                  <div key={field.id} className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {field.label}
                      </label>
                      <div className="relative cursor-help group/tip">
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover/tip:opacity-100 pointer-events-none transition-opacity z-10">
                          {field.tip}
                        </div>
                      </div>
                    </div>
                    <input
                      type="number"
                      name={field.id}
                      min={field.min}
                      max={field.max}
                      placeholder={`${field.min} – ${field.max}`}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-sm dark:text-white"
                      value={formData[field.id as keyof AssessmentData]}
                      onChange={handleInputChange}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`w-full h-12 flex items-center justify-center gap-2 rounded-lg font-semibold transition-all active:scale-[0.98]
                ${
                  isFormValid && !isLoading
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyzing Risk Profile...</span>
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  <span>Run Risk Assessment</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* ── ZONE B: RESULTS PANEL ── */}
        {prediction && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6 pb-12">
            {(() => {
              const confidenceInfo = getConfidenceInfo(prediction.confidence);
              const recMeta =
                prediction.recommendation === "REJECT"
                  ? {
                      icon: XCircle,
                      color: "text-red-600",
                      bg: "bg-red-50 dark:bg-red-900/20",
                      label: "Reject Application",
                      description:
                        "Multiple high-risk indicators suggest elevated default risk.",
                    }
                  : prediction.recommendation === "REVIEW"
                    ? {
                        icon: AlertTriangle,
                        color: "text-amber-600",
                        bg: "bg-amber-50 dark:bg-amber-900/20",
                        label: "Manual Review Required",
                        description:
                          "Some risk indicators require additional verification.",
                      }
                    : {
                        icon: CheckCircle,
                        color: "text-green-600",
                        bg: "bg-green-50 dark:bg-green-900/20",
                        label: "Approve Application",
                        description:
                          "This applicant demonstrates a strong repayment profile.",
                      };
              return (
                <>
            {/* Applicant Summary */}
            <div className="bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                Applicant Summary
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Age
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formData.age}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Income
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    ₹{Number(formData.netMonthlyIncome).toLocaleString("en-IN")}/mo
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Credit Score
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formData.creditScore}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Overall Risk
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {prediction.risk_label}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Recommendation
                  </p>
                  <p className={`text-sm font-semibold ${recMeta.color}`}>
                    {recMeta.label}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Overview */}
            <div className="bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Assessment Result
                </p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {formData.borrowerName || "Unknown"}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full
  ${
    prediction.risk_label === "Very High Risk"
      ? "bg-red-100 text-red-700"
      : prediction.risk_label === "High Risk"
        ? "bg-orange-100 text-orange-700"
        : prediction.risk_label === "Medium Risk"
          ? "bg-yellow-100 text-yellow-700"
          : prediction.risk_label === "Low Risk"
            ? "bg-green-100 text-green-700"
            : "bg-emerald-100 text-emerald-700"
  }`}
                >
                  {prediction.risk_label}
                </span>
              </div>
            </div>

            {/* Gauge + Recommendation row */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* Confidence Gauge */}
              <div className="md:col-span-2 bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6 flex flex-col items-center justify-center min-h-[240px]">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-6">
                  Confidence Score
                </p>
                <div className="relative">
                  <svg
                    className="w-40 h-24 transform translate-y-2"
                    viewBox="0 0 160 90"
                  >
                    <defs>
                      <linearGradient
                        id="gaugeGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#22c55e" />
                      </linearGradient>
                    </defs>
                    {/* Track */}
                    <path
                      d="M 20 80 A 60 60 0 0 1 140 80"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="10"
                      strokeLinecap="round"
                      className="dark:stroke-slate-800"
                    />
                    {/* Fill */}
                    <path
                      d="M 20 80 A 60 60 0 0 1 140 80"
                      fill="none"
                      stroke="url(#gaugeGradient)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray="251"
                      style={{
                        strokeDashoffset: gaugeOffset,
                        transition: "stroke-dashoffset 0.8s ease-out",
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                    <span className="text-3xl font-mono font-bold text-slate-900 dark:text-white">
                      {prediction.confidence}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      / 100
                    </span>
                  </div>
                </div>
                <p className={`text-sm font-semibold mt-3 ${confidenceInfo.color}`}>
                  {confidenceInfo.label}
                </p>
                <p className="text-xs text-slate-500 mt-1 text-center max-w-[220px]">
                  {confidenceInfo.description}
                </p>
              </div>

              {/* Recommendation */}
              <div className="md:col-span-3 bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    AI Recommendation
                  </h4>
                </div>
                <div className="space-y-3">
                  <div className="border-l-2 border-blue-500 pl-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${recMeta.bg} ${recMeta.color}`}>
                        <recMeta.icon className="w-6 h-6" />
                      </div>
                      <p className={`font-bold text-lg ${recMeta.color}`}>
                        {recMeta.label}
                      </p>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">
                      {recMeta.description}
                    </p>
                  </div>
                  {(() => {
                    // Prefer explanations built from the actual entered values
                    // (e.g. "Credit Score (760) significantly reduced the
                    // predicted risk.") over generic backend text.
                    const generated = prediction.top_factors
                      ?.map((factor) => {
                        const meta = FEATURE_MAP[factor.feature];
                        if (!meta) return null;
                        const rawValue = formData[meta.formKey];
                        if (rawValue === "") return null;

                        const absImpact = Math.abs(factor.impact);
                        const level =
                          absImpact >= 0.5
                            ? "High"
                            : absImpact >= 0.2
                              ? "Medium"
                              : "Low";
                        const increasedRisk = factor.effect === "Increased Risk";

                        const phrase = increasedRisk
                          ? level === "High"
                            ? "significantly increased the predicted risk."
                            : level === "Medium"
                              ? "moderately increased the risk profile."
                              : "slightly increased the risk profile."
                          : level === "High"
                            ? "significantly reduced the predicted risk."
                            : level === "Medium"
                              ? "supported a lower risk profile."
                              : "had a minor positive effect on the risk profile.";

                        return `${meta.label} (${rawValue}${meta.suffix ?? ""}) ${phrase}`;
                      })
                      .filter((s): s is string => Boolean(s));

                    const explanationList =
                      generated && generated.length > 0
                        ? generated
                        : prediction.explanations;

                    return explanationList && explanationList.length > 0 ? (
                      <ul className="mt-4 space-y-2">
                        {explanationList.map((exp, idx) => (
                          <li
                            key={idx}
                            className="text-sm text-slate-600 dark:text-slate-400"
                          >
                            • {exp}
                          </li>
                        ))}
                      </ul>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>

            {/* Risk Drivers — live from API */}
            {prediction.top_factors && prediction.top_factors.length > 0 && (
              <div className="bg-white dark:bg-[hsl(222,47%,9%)] border border-[#E2E8F0] dark:border-[hsl(222,30%,18%)] rounded-xl p-6">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">
                  Top Risk Drivers
                </h4>
                <div className="space-y-6">
                  {(() => {
                    const maxImpact = Math.max(
                      ...prediction.top_factors.map((f) => Math.abs(f.impact))
                    );
                    return prediction.top_factors.map((factor, i) => {
                      const absImpact = Math.abs(factor.impact);
                      const level =
                        absImpact >= 0.5
                          ? "High"
                          : absImpact >= 0.2
                            ? "Medium"
                            : "Low";
                      const increasedRisk = factor.effect === "Increased Risk";
                      const featureLabel =
                        FEATURE_MAP[factor.feature]?.label ?? factor.feature;
                      return (
                        <div
                          key={i}
                          className="flex flex-col sm:flex-row sm:items-center gap-4"
                        >
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1.5">
                              <div>
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {featureLabel}
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span
                                    className={`text-xs font-semibold ${
                                      increasedRisk
                                        ? "text-red-600"
                                        : "text-green-600"
                                    }`}
                                  >
                                    {increasedRisk
                                      ? "↑ Increased Risk"
                                      : "↓ Reduced Risk"}
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] px-2 py-0.5 font-bold rounded-full uppercase ${impactBadgeClass[level]}`}
                              >
                                {level} Impact
                              </span>
                            </div>
                            <div className="mt-2">
                              <div className="flex justify-between mb-1">
                                <span className="text-sm">
                                  {featureLabel}
                                </span>

                                <span className="font-bold">
                                  {"Impact Score : "+(Math.abs(factor.impact) * 100).toFixed(0)}%
                                </span>
                              </div>

                              <div className="w-full bg-slate-200 h-2 rounded">
                                <div
                                  className={
                                    increasedRisk
                                      ? "bg-red-500 h-2 rounded"
                                      : "bg-green-500 h-2 rounded"
                                  }
                                  style={{
                                    width: `${(Math.abs(factor.impact) / maxImpact) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

export default NewAssessment;