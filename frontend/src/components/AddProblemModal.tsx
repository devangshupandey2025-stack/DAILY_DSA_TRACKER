'use client';

import { useState } from 'react';
import { logProblem } from '@/lib/api';
import { X, Loader2, CheckCircle, Link as LinkIcon, Zap } from 'lucide-react';

interface AddProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddProblemModal({ isOpen, onClose, onSuccess }: AddProblemModalProps) {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{
    title: string;
    platform: string;
    streak: number;
    category?: string;
    subcategory?: string;
    difficulty?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(null);
    setIsLoading(true);

    try {
      const res = await logProblem(url);
      if (res.data) {
        setSuccess({
          title: res.data.problem.title,
          platform: res.data.problem.platform,
          streak: res.data.streak.current,
          category: res.data.problem.category,
          subcategory: res.data.problem.subcategory,
          difficulty: res.data.problem.difficulty
        });
        setUrl('');
        setTimeout(() => {
          onSuccess();
          onClose();
          setSuccess(null);
        }, 3000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log problem');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setUrl('');
      setError('');
      setSuccess(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  const getDifficultyColor = (diff?: string) => {
    switch (diff) {
      case 'Easy': return 'text-[#00b8a3] bg-[#00b8a3]/20';
      case 'Medium': return 'text-[#ffc01e] bg-[#ffc01e]/20';
      case 'Hard': return 'text-[#ff375f] bg-[#ff375f]/20';
      default: return 'text-[#afafb3] bg-[#303030]';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#282828] rounded-lg shadow-2xl w-full max-w-md border border-[#3d3d3d] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#3d3d3d]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#1a1a1a]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#eff1f6]">Log Problem</h2>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-1.5 hover:bg-[#3d3d3d] rounded transition-colors"
          >
            <X className="w-5 h-5 text-[#8a8a8a]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          {error && (
            <div className="mb-4 p-3 bg-[#ff375f]/10 border border-[#ff375f]/30 rounded text-[#ff375f] text-sm">
              {error}
            </div>
          )}

          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-[#00b8a3]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-[#00b8a3]" />
              </div>
              <h3 className="text-lg font-semibold text-[#eff1f6] mb-1">
                Accepted
              </h3>
              <p className="text-[#afafb3] mb-1 text-sm">
                {success.title}
              </p>
              <p className="text-xs text-[#8a8a8a] mb-4">
                {success.platform.charAt(0).toUpperCase() + success.platform.slice(1)}
              </p>
              
              {/* AI Categorization Tags */}
              {success.category && (
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  <span className="px-2.5 py-1 bg-[#303030] text-[#eff1f6] rounded text-xs font-medium">
                    {success.category}
                  </span>
                  {success.subcategory && (
                    <span className="px-2.5 py-1 bg-[#303030] text-[#ffa116] rounded text-xs font-medium">
                      {success.subcategory}
                    </span>
                  )}
                  {success.difficulty && (
                    <span className={`px-2.5 py-1 rounded text-xs font-medium ${getDifficultyColor(success.difficulty)}`}>
                      {success.difficulty}
                    </span>
                  )}
                </div>
              )}
              
              {/* Streak Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-3 bg-[#303030] rounded-lg">
                <span className="text-2xl">🔥</span>
                <div className="text-left">
                  <div className="text-2xl font-bold text-[#ffa116]">{success.streak}</div>
                  <div className="text-xs text-[#8a8a8a]">day streak</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8a8a]" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste problem URL..."
                    required
                    className="input-modern pl-10"
                    autoFocus
                  />
                </div>
                <p className="mt-2 text-xs text-[#8a8a8a]">
                  Supports LeetCode, Codeforces, HackerRank, GFG, CodeChef
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || !url}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Logging...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Submit
                  </>
                )}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
