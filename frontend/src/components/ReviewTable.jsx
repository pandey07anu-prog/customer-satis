import React from 'react';
import { Star, Trash2, Tag, Calendar, User } from 'lucide-react';
import { SentimentBadge, SatisfactionLevelBadge } from './SentimentBadge';

export default function ReviewTable({ reviews, onDelete, showDelete = false }) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-12 glass-card rounded-2xl border border-slate-800">
        <p className="text-slate-400 text-sm">No customer reviews available.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 glass-card">
      <table className="w-full text-left text-sm text-slate-300">
        <thead className="bg-slate-900/90 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
          <tr>
            <th className="px-4 py-3.5">Customer & Category</th>
            <th className="px-4 py-3.5">Review Text</th>
            <th className="px-4 py-3.5">Rating</th>
            <th className="px-4 py-3.5">Sentiment</th>
            <th className="px-4 py-3.5">Satisfaction</th>
            <th className="px-4 py-3.5">Confidence</th>
            {showDelete && <th className="px-4 py-3.5 text-right">Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {reviews.map((rev) => (
            <tr key={rev.review_id} className="hover:bg-slate-900/40 transition-colors">
              {/* Customer & Category */}
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-blue-400">
                    {rev.customer_name ? rev.customer_name.charAt(0).toUpperCase() : 'C'}
                  </div>
                  <div>
                    <div className="font-semibold text-white flex items-center gap-1 text-sm">
                      {rev.customer_name}
                    </div>
                    <div className="flex items-center space-x-2 mt-0.5 text-xs text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                        {rev.product_category}
                      </span>
                      <span className="flex items-center text-[11px]">
                        <Calendar className="w-3 h-3 mr-1 text-slate-500" />
                        {rev.created_at}
                      </span>
                    </div>
                  </div>
                </div>
              </td>

              {/* Review Text & Issue Tags */}
              <td className="px-4 py-4 max-w-xs md:max-w-md">
                <p className="text-slate-200 text-sm line-clamp-2">{rev.review_text}</p>
                {rev.detected_issues && rev.detected_issues.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {rev.detected_issues.map((issue, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-500/10 text-rose-300 border border-rose-500/20"
                      >
                        <Tag className="w-2.5 h-2.5 mr-1" /> {issue}
                      </span>
                    ))}
                  </div>
                )}
              </td>

              {/* Rating */}
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-slate-400 ml-1 font-mono">({rev.rating}/5)</span>
                </div>
              </td>

              {/* Sentiment */}
              <td className="px-4 py-4 whitespace-nowrap">
                <SentimentBadge sentiment={rev.sentiment} />
              </td>

              {/* Satisfaction Score & Level */}
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="flex flex-col space-y-1">
                  <SatisfactionLevelBadge level={rev.satisfaction_level} />
                  <span className="text-xs font-mono text-slate-400">
                    Score: <strong className="text-white">{rev.satisfaction_score}</strong>/100
                  </span>
                </div>
              </td>

              {/* Confidence Score */}
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="w-24">
                  <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
                    <span>{Math.round((rev.confidence_score || 0.85) * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-emerald-400 h-1.5 rounded-full"
                      style={{ width: `${Math.round((rev.confidence_score || 0.85) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </td>

              {/* Action */}
              {showDelete && (
                <td className="px-4 py-4 whitespace-nowrap text-right">
                  <button
                    onClick={() => onDelete && onDelete(rev.review_id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                    title="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
