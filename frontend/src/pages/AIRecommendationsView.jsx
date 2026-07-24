import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  AlertCircle, 
  CheckCircle, 
  Target, 
  Flame, 
  RefreshCw,
  ShieldAlert
} from 'lucide-react';
import { getAIRecommendations } from '../services/api';

export default function AIRecommendationsView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAIRecommendations();
      setData(res);
    } catch (err) {
      setError('Failed to fetch AI recommendations from Amazon Bedrock.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-400 border-t-transparent"></div>
        <p className="text-sm text-slate-400">Invoking Amazon Bedrock (Claude 3 LLM)...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-12 glass-card rounded-2xl border border-slate-800 space-y-4">
        <p className="text-rose-400 text-sm">{error || 'No recommendation data returned.'}</p>
        <button
          onClick={fetchRecommendations}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
        >
          Retry Request
        </button>
      </div>
    );
  }

  const {
    business_insights,
    customer_improvement_suggestions,
    common_complaints,
    strengths,
    action_plan,
    priority_improvements
  } = data;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            AI Recommendations & Insights
            <span className="px-3 py-1 text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Amazon Bedrock
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Generative AI analysis delivering executive summary, customer suggestions, and action items
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-2 transition-all"
        >
          <RefreshCw className="w-4 h-4 text-amber-400" />
          <span>Regenerate Insights</span>
        </button>
      </div>

      {/* Business Insights & Priority Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Business Insights */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            Executive Business Insights
          </h3>
          <ul className="space-y-3">
            {business_insights.map((bi, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-sm text-slate-200">
                <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{bi}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Priority Improvements */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-400" />
            Priority Improvements
          </h3>
          <div className="space-y-2.5">
            {priority_improvements.map((pi, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200 font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{pi}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Plan */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-400" />
            Strategic Action Plan
          </h3>
          <span className="text-xs text-slate-400 font-mono">Prioritized Matrix</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {action_plan.map((item, idx) => {
            const isHigh = item.priority === 'High';
            const isMed = item.priority === 'Medium';
            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isHigh
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : isMed
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-blue-500/10 border-blue-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                      isHigh
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : isMed
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    }`}
                  >
                    {item.priority} Priority
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Step #{idx + 1}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{item.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Strengths, Suggestions & Complaints Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Product Strengths */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            Core Strengths
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {strengths.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Improvement Suggestions */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-blue-400" />
            Improvement Suggestions
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {customer_improvement_suggestions.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-blue-400 font-bold">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Common Complaints */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            Common Complaints
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {common_complaints.map((c, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
