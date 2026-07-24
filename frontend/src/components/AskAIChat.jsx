import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, HelpCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { askAIQuestion } from '../services/api';

export default function AskAIChat() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      question: 'Welcome to Ask AI!',
      answer: 'I am your Amazon Bedrock Assistant. Ask me anything about your customer feedback, complaints, or improvement actions.',
      key_findings: [
        'Analyze complaints across Electronics and Audio Gear',
        'Identify drivers of positive & negative ratings',
        'Generate executive summaries for management'
      ],
      recommended_action: 'Type a question below or choose a sample prompt to begin.'
    }
  ]);

  const sampleQuestions = [
    "What are customers unhappy about?",
    "What should management improve?",
    "Summarize customer feedback.",
    "Which products receive negative reviews?"
  ];

  const handleSend = async (queryText = null) => {
    const q = queryText || question;
    if (!q || !q.trim() || loading) return;

    setLoading(true);
    setQuestion('');

    try {
      const res = await askAIQuestion(q);
      setChatHistory(prev => [
        ...prev,
        {
          sender: 'user',
          text: q
        },
        {
          sender: 'ai',
          question: res.question,
          answer: res.answer,
          key_findings: res.key_findings || [],
          recommended_action: res.recommended_action
        }
      ]);
    } catch (error) {
      setChatHistory(prev => [
        ...prev,
        { sender: 'user', text: q },
        {
          sender: 'ai',
          answer: "Unable to process query at the moment. Please ensure the backend is running.",
          key_findings: [],
          recommended_action: "Retry question."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[650px] rounded-2xl border border-slate-800 glass-card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 shadow-md">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Amazon Bedrock Assistant
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Claude 3 LLM
              </span>
            </h3>
            <p className="text-xs text-slate-400">Natural language query engine over customer reviews</p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {chatHistory.map((item, idx) => (
          <div key={idx} className={`flex ${item.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {item.sender === 'user' ? (
              <div className="max-w-lg bg-blue-600 text-white p-4 rounded-2xl rounded-tr-none shadow-md">
                <p className="text-sm font-medium">{item.text}</p>
              </div>
            ) : (
              <div className="max-w-2xl bg-slate-900/90 border border-slate-800 p-5 rounded-2xl rounded-tl-none space-y-4 text-slate-200">
                <p className="text-sm leading-relaxed text-slate-100 font-normal">{item.answer}</p>
                
                {item.key_findings && item.key_findings.length > 0 && (
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                    <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Key Findings
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {item.key_findings.map((kf, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                          <span>{kf}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.recommended_action && (
                  <div className="flex items-center space-x-2 text-xs bg-blue-500/10 border border-blue-500/20 text-blue-300 p-3 rounded-xl">
                    <ArrowRight className="w-4 h-4 text-blue-400 shrink-0" />
                    <span><strong>Action Plan:</strong> {item.recommended_action}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl rounded-tl-none flex items-center space-x-3">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-amber-400 border-t-transparent"></div>
              <span className="text-xs text-slate-400">Amazon Bedrock LLM is analyzing reviews...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      <div className="px-6 py-2 bg-slate-900/50 border-t border-slate-800/60 overflow-x-auto flex items-center space-x-2 no-scrollbar">
        <span className="text-[11px] font-semibold text-slate-400 shrink-0 flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-slate-400" /> Quick Prompts:
        </span>
        {sampleQuestions.map((sq, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(sq)}
            className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all shrink-0"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Question Input */}
      <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center space-x-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask Amazon Bedrock about customer feedback, complaints, or products..."
          className="flex-1 bg-slate-950 text-white placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-amber-500/50 transition-all"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !question.trim()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-all"
        >
          <span>Ask</span>
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
