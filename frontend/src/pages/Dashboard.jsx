import React from 'react';
import { 
  Users, 
  ThumbsUp, 
  ThumbsDown, 
  Minus, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar 
} from 'recharts';
import StatsCard from '../components/StatsCard';
import ReviewTable from '../components/ReviewTable';

export default function Dashboard({ metrics, onNavigate }) {
  if (!metrics) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  const {
    total_reviews,
    positive_reviews,
    negative_reviews,
    neutral_reviews,
    average_satisfaction_score,
    overall_status,
    customer_trend,
    top_issues,
    recent_reviews
  } = metrics;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Executive Dashboard
            <span className="px-3 py-1 text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full">
              Real-time Analytics
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            AI-driven satisfaction scoring and Amazon Comprehend sentiment distribution
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('upload')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all flex items-center space-x-2"
          >
            <span>Upload New Reviews</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Reviews"
          value={total_reviews}
          subtext="Ingested into DynamoDB"
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Positive Reviews"
          value={positive_reviews}
          subtext={`${total_reviews > 0 ? Math.round((positive_reviews / total_reviews) * 100) : 0}% of total volume`}
          icon={ThumbsUp}
          color="emerald"
        />
        <StatsCard
          title="Negative Reviews"
          value={negative_reviews}
          subtext={`${total_reviews > 0 ? Math.round((negative_reviews / total_reviews) * 100) : 0}% requiring action`}
          icon={ThumbsDown}
          color="rose"
        />
        <StatsCard
          title="Neutral Reviews"
          value={neutral_reviews}
          subtext="Balanced customer sentiment"
          icon={Minus}
          color="amber"
        />
        <StatsCard
          title="Avg Satisfaction"
          value={`${average_satisfaction_score}/100`}
          subtext={`Status: ${overall_status}`}
          icon={Sparkles}
          color="purple"
        />
      </div>

      {/* Charts Section: Line Chart Trend & Top Complaints */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                Customer Satisfaction Trend
              </h3>
              <p className="text-xs text-slate-400">Monthly satisfaction score trajectory</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
              +4.8% vs last month
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={customer_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="average_score"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Issues Breakdown */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Top Complaint Categories
                </h3>
                <p className="text-xs text-slate-400">Automated NLP issue extraction</p>
              </div>
            </div>

            <div className="space-y-4">
              {top_issues && top_issues.length > 0 ? (
                top_issues.map((issue, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-200">{issue.category}</span>
                      <span className="text-amber-400 font-mono">{issue.count} incidents</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-rose-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(100, (issue.count / (total_reviews || 1)) * 100 * 3)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">No major complaints detected.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('insights')}
            className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-blue-400 flex items-center justify-center space-x-2 transition-all"
          >
            <span>View Bedrock AI Recommendations</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Reviews List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            Recent Reviews
          </h3>
          <button
            onClick={() => onNavigate('admin')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
          >
            View All ({total_reviews}) →
          </button>
        </div>

        <ReviewTable reviews={recent_reviews} showDelete={false} />
      </div>
    </div>
  );
}
