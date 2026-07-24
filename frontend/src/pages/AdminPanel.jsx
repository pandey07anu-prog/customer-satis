import React, { useState } from 'react';
import { Search, Filter, Download, Plus, Trash2, RefreshCw, ShieldCheck, Database, FileSpreadsheet } from 'lucide-react';
import { deleteReview, triggerAnalysis } from '../services/api';
import ReviewTable from '../components/ReviewTable';

export default function AdminPanel({ reviews, onRefresh }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sentimentFilter, setSentimentFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);

  // Filter reviews
  const filteredReviews = reviews.filter((r) => {
    const matchesSearch =
      !searchTerm ||
      r.review_text?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.product_category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' ||
      r.product_category?.toLowerCase() === categoryFilter.toLowerCase();

    const matchesSentiment =
      sentimentFilter === 'All' ||
      r.sentiment?.toUpperCase() === sentimentFilter.toUpperCase();

    return matchesSearch && matchesCategory && matchesSentiment;
  });

  const handleDelete = async (reviewId) => {
    if (!window.confirm(`Are you sure you want to delete review '${reviewId}'?`)) return;
    setDeletingId(reviewId);
    try {
      await deleteReview(reviewId);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(`Failed to delete review: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    if (!filteredReviews || filteredReviews.length === 0) return;

    const headers = ['Review ID', 'Customer Name', 'Category', 'Rating', 'Sentiment', 'Satisfaction Score', 'Satisfaction Level', 'Review Text', 'Date'];
    const rows = filteredReviews.map((r) => [
      r.review_id,
      `"${r.customer_name}"`,
      `"${r.product_category}"`,
      r.rating,
      r.sentiment,
      r.satisfaction_score,
      r.satisfaction_level,
      `"${r.review_text.replace(/"/g, '""')}"`,
      r.created_at
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `customer_reviews_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Admin Operations Panel
            <span className="px-3 py-1 text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> DynamoDB Manager
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Search, filter, delete, re-analyze customer reviews, and export CSV executive reports
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            disabled={filteredReviews.length === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center space-x-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV Report ({filteredReviews.length})</span>
          </button>

          <button
            onClick={onRefresh}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-all"
            title="Refresh database"
          >
            <RefreshCw className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      </div>

      {/* Control Bar: Search & Filter Toolbar */}
      <div className="glass-card p-5 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, text, category..."
            className="w-full bg-slate-950 text-white text-xs rounded-xl pl-10 pr-4 py-3 border border-slate-800 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-blue-500/50"
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Audio Gear">Audio Gear</option>
            <option value="Smart Home">Smart Home</option>
            <option value="Accessories">Accessories</option>
          </select>
        </div>

        {/* Sentiment Filter */}
        <div>
          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-blue-500/50"
          >
            <option value="All">All Sentiments</option>
            <option value="POSITIVE">Positive</option>
            <option value="NEGATIVE">Negative</option>
            <option value="NEUTRAL">Neutral</option>
          </select>
        </div>

        {/* Counter */}
        <div className="flex items-center justify-end px-4 py-2 bg-slate-950/80 rounded-xl border border-slate-800/80 text-xs text-slate-400">
          <span>Showing <strong>{filteredReviews.length}</strong> of {reviews.length} entries</span>
        </div>
      </div>

      {/* Review Management Table */}
      <ReviewTable reviews={filteredReviews} onDelete={handleDelete} showDelete={true} />
    </div>
  );
}
