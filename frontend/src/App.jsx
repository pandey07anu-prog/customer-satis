import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import IngestUpload from './pages/IngestUpload';
import Analytics from './pages/Analytics';
import AIRecommendationsView from './pages/AIRecommendationsView';
import AdminPanel from './pages/AdminPanel';
import AskAIChat from './components/AskAIChat';
import { getDashboardMetrics, getReviews, getHealthStatus } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [metrics, setMetrics] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      const [mRes, rRes, hRes] = await Promise.all([
        getDashboardMetrics().catch(() => null),
        getReviews().catch(() => []),
        getHealthStatus().catch(() => null),
      ]);
      if (mRes) setMetrics(mRes);
      if (rRes) setReviews(rRes);
      if (hRes) setSystemStatus(hRes);
    } catch (err) {
      console.error("Data refresh failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Navigation Header */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} systemStatus={systemStatus} />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent"></div>
            <p className="text-sm text-slate-400">Loading AI Customer Satisfaction Platform...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard metrics={metrics} onNavigate={setActiveTab} />
            )}
            {activeTab === 'upload' && (
              <IngestUpload onUploadSuccess={refreshData} />
            )}
            {activeTab === 'insights' && (
              <AIRecommendationsView />
            )}
            {activeTab === 'ask-ai' && (
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                  <h1 className="text-3xl font-extrabold text-white tracking-tight">Ask AI Assistant</h1>
                  <p className="text-slate-400 text-sm">Query customer feedback in natural language powered by Amazon Bedrock</p>
                </div>
                <AskAIChat />
              </div>
            )}
            {activeTab === 'analytics' && (
              <Analytics metrics={metrics} reviews={reviews} />
            )}
            {activeTab === 'admin' && (
              <AdminPanel reviews={reviews} onRefresh={refreshData} />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/60 border-t border-slate-800/80 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 University AWS Course Project — AI-Driven Predictive Customer Satisfaction</p>
          <div className="flex items-center space-x-4">
            <span className="text-slate-400">AWS Bedrock</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-400">Amazon Comprehend</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-400">DynamoDB & S3</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
