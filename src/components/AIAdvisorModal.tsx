import React, { useState } from 'react';
import { ProfileType } from '../types';
import { PROFILES } from '../data/mealPlansData';
import { X, Bot, Sparkles, Send, Loader2, RefreshCw } from 'lucide-react';

interface AIAdvisorModalProps {
  currentProfile: ProfileType;
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export const AIAdvisorModal: React.FC<AIAdvisorModalProps> = ({
  currentProfile,
  isOpen,
  onClose,
  initialPrompt = ''
}) => {
  if (!isOpen) return null;

  const profileInfo = PROFILES.find(p => p.id === currentProfile) || PROFILES[0];
  const [prompt, setPrompt] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const handleAskAI = async (customQuery?: string) => {
    const q = customQuery || prompt;
    if (!q.trim()) return;

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch('/api/gemini-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          profileType: profileInfo.name,
          healthCondition: profileInfo.description
        })
      });

      const data = await res.json();
      if (data.success) {
        setResponse(data.text);
      } else {
        setResponse('Failed to generate recommendation. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setResponse('Error connecting to AI nutrition service.');
    } finally {
      setLoading(false);
    }
  };

  // Quick prompt suggestions including variation requests
  const suggestions = [
    `Give me an alternative lunch Kuzhambu variation`,
    `Suggest 3 easy breakfast swaps for ${profileInfo.name}`,
    `I don't have a specific ingredient in my pantry, what can I substitute?`,
    `Suggest a lighter dinner variation for today`
  ];

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between z-10">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">AI South Indian Nutritionist</h2>
              <p className="text-xs text-stone-500">Tailored variations for {profileInfo.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 flex-1 overflow-y-auto">
          
          {/* Prompt Input Area */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
              Ask for meal variations, pantry substitutions, or custom recipes:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                placeholder="e.g., Suggest a different lunch Kuzhambu for today..."
                className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors"
              />
              <button
                onClick={() => handleAskAI()}
                disabled={loading || !prompt.trim()}
                className="px-5 py-3 bg-orange-500 text-white rounded-2xl text-xs font-semibold hover:bg-orange-600 disabled:opacity-50 transition-all flex items-center space-x-1 shadow-md shadow-orange-500/20 shrink-0"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            </div>
          </div>

          {/* Quick Suggestions */}
          {!response && !loading && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Quick Variation Prompts:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setPrompt(sug);
                      handleAskAI(sug);
                    }}
                    className="text-xs bg-stone-100 hover:bg-orange-50 hover:text-orange-700 text-stone-700 px-3 py-2 rounded-xl border border-stone-200 transition-colors text-left flex items-center space-x-1.5"
                  >
                    <RefreshCw className="w-3 h-3 text-orange-500" />
                    <span>{sug}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
              <p className="text-xs text-stone-500 font-medium animate-pulse">Currating alternate South Indian variations...</p>
            </div>
          )}

          {/* Response Output */}
          {response && (
            <div className="bg-stone-50 border border-stone-200 rounded-3xl p-5 space-y-3 animate-fadeIn">
              <div className="flex items-center space-x-2 text-xs font-bold text-orange-600 border-b border-stone-200 pb-3">
                <Sparkles className="w-4 h-4" />
                <span>Custom Variation Recommendation</span>
              </div>
              <div className="text-xs text-stone-800 leading-relaxed whitespace-pre-line font-sans">
                {response}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
