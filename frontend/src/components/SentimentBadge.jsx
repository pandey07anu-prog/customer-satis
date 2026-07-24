import React from 'react';
import { ThumbsUp, ThumbsDown, Minus, Award, AlertCircle, CheckCircle2 } from 'lucide-react';

export function SentimentBadge({ sentiment }) {
  const s = String(sentiment || 'NEUTRAL').toUpperCase();

  if (s === 'POSITIVE') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
        <ThumbsUp className="w-3 h-3 mr-1" /> Positive
      </span>
    );
  } else if (s === 'NEGATIVE') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
        <ThumbsDown className="w-3 h-3 mr-1" /> Negative
      </span>
    );
  } else {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-300 border border-slate-500/30">
        <Minus className="w-3 h-3 mr-1" /> Neutral
      </span>
    );
  }
}

export function SatisfactionLevelBadge({ level }) {
  const l = String(level || 'Average');

  if (l === 'Excellent') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40">
        <Award className="w-3 h-3 mr-1 text-emerald-400" /> Excellent
      </span>
    );
  } else if (l === 'Good') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-500/40">
        <CheckCircle2 className="w-3 h-3 mr-1 text-blue-400" /> Good
      </span>
    );
  } else if (l === 'Average') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/40">
        <Minus className="w-3 h-3 mr-1 text-amber-400" /> Average
      </span>
    );
  } else {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/40">
        <AlertCircle className="w-3 h-3 mr-1 text-rose-400" /> Poor
      </span>
    );
  }
}
