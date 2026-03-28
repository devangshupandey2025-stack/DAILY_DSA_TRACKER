'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getDashboard, DashboardData } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Heatmap from '@/components/Heatmap';
import AddProblemModal from '@/components/AddProblemModal';
import ReminderSettings from '@/components/ReminderSettings';
import ConceptsView from '@/components/ConceptsView';
import { Plus, ExternalLink, Loader2, Bell, Flame, TrendingUp, Target, Calendar, CheckCircle2, LayoutDashboard, BookOpen, Clock, ChevronRight } from 'lucide-react';

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'concepts'>('overview');

  const fetchDashboard = async () => {
    try {
      const res = await getDashboard();
      if (res.data) {
        setData(res.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchDashboard();
    }
  }, [user, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-[#ffa116]" />
          <p className="text-[#afafb3] text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <p className="text-[#afafb3]">Failed to load dashboard</p>
      </div>
    );
  }

  const platformIcons: Record<string, string> = {
    leetcode: '🟡',
    codeforces: '🔵',
    hackerrank: '🟢',
    geeksforgeeks: '🟤',
    codechef: '🟠',
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-6 mb-6">
          {/* Left: User Info Card */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-[#282828] rounded-lg border border-[#3d3d3d] p-5">
              {/* User Avatar & Name */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded-lg flex items-center justify-center text-[#1a1a1a] text-3xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#eff1f6]">{user?.name}</h2>
                  <p className="text-sm text-[#8a8a8a]">@{user?.name?.toLowerCase().replace(/\s/g, '')}</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-[#303030] rounded-lg p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Flame className="w-4 h-4 text-[#ffa116]" />
                  </div>
                  <div className="text-2xl font-bold text-[#ffa116]">{data.stats.currentStreak}</div>
                  <div className="text-xs text-[#8a8a8a]">Day Streak</div>
                </div>
                <div className="bg-[#303030] rounded-lg p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Target className="w-4 h-4 text-[#00b8a3]" />
                  </div>
                  <div className="text-2xl font-bold text-[#eff1f6]">{data.stats.longestStreak}</div>
                  <div className="text-xs text-[#8a8a8a]">Max Streak</div>
                </div>
              </div>

              {/* Problem Stats */}
              <div className="border-t border-[#3d3d3d] pt-4 mt-4">
                <h3 className="text-sm font-medium text-[#afafb3] mb-3">Solved Problems</h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl font-bold text-[#eff1f6]">{data.stats.totalSolved}</span>
                  <span className="text-sm text-[#8a8a8a]">Total</span>
                </div>
                
                {/* Difficulty breakdown would go here if we had the data */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#00b8a3] w-14">Easy</span>
                    <div className="flex-1 h-2 bg-[#3d3d3d] rounded-full overflow-hidden">
                      <div className="h-full bg-[#00b8a3] rounded-full" style={{ width: '30%' }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#ffc01e] w-14">Medium</span>
                    <div className="flex-1 h-2 bg-[#3d3d3d] rounded-full overflow-hidden">
                      <div className="h-full bg-[#ffc01e] rounded-full" style={{ width: '50%' }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#ff375f] w-14">Hard</span>
                    <div className="flex-1 h-2 bg-[#3d3d3d] rounded-full overflow-hidden">
                      <div className="h-full bg-[#ff375f] rounded-full" style={{ width: '20%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-4 pt-4 border-t border-[#3d3d3d]">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Log Problem
                </button>
                <button
                  onClick={() => setIsReminderOpen(true)}
                  className="w-full mt-2 btn-secondary flex items-center justify-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  Set Reminder
                </button>
              </div>
            </div>
          </div>

          {/* Right: Main Content */}
          <div className="flex-1 min-w-0">
            {/* Tabs */}
            <div className="lc-tabs mb-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`lc-tab ${activeTab === 'overview' ? 'active' : ''}`}
              >
                <LayoutDashboard className="w-4 h-4 inline-block mr-1.5" />
                Overview
              </button>
              <button
                onClick={() => setActiveTab('concepts')}
                className={`lc-tab ${activeTab === 'concepts' ? 'active' : ''}`}
              >
                <BookOpen className="w-4 h-4 inline-block mr-1.5" />
                Concepts
              </button>
            </div>

            {activeTab === 'concepts' ? (
              <ConceptsView />
            ) : (
              <>
                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <div className="lc-stat">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-[#ffa116]" />
                      <span className="text-xs text-[#8a8a8a]">Today</span>
                    </div>
                    <div className="lc-stat-value">{data.stats.todayCount}</div>
                    <div className="lc-stat-label">problems</div>
                  </div>
                  <div className="lc-stat">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-[#00b8a3]" />
                      <span className="text-xs text-[#8a8a8a]">This Week</span>
                    </div>
                    <div className="lc-stat-value">{data.stats.weekCount || 0}</div>
                    <div className="lc-stat-label">problems</div>
                  </div>
                  <div className="lc-stat">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-[#ffc01e]" />
                      <span className="text-xs text-[#8a8a8a]">Total</span>
                    </div>
                    <div className="lc-stat-value">{data.stats.totalSolved}</div>
                    <div className="lc-stat-label">solved</div>
                  </div>
                  <div className="lc-stat">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-[#ff375f]" />
                      <span className="text-xs text-[#8a8a8a]">Platforms</span>
                    </div>
                    <div className="lc-stat-value">{Object.keys(data.platformBreakdown).length}</div>
                    <div className="lc-stat-label">active</div>
                  </div>
                </div>

                {/* Heatmap */}
                <div className="lc-card mb-6">
                  <div className="lc-card-header">
                    <h3 className="text-sm font-medium text-[#eff1f6]">Activity</h3>
                    <span className="text-xs text-[#8a8a8a]">{data.stats.totalSolved} problems in the last year</span>
                  </div>
                  <div className="lc-card-body">
                    <Heatmap data={data.heatmap} />
                  </div>
                </div>

                {/* Two Column Layout */}
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Recent Problems */}
                  <div className="lc-card">
                    <div className="lc-card-header">
                      <h3 className="text-sm font-medium text-[#eff1f6]">Recent Submissions</h3>
                      <span className="text-xs text-[#8a8a8a]">{data.recentProblems.length} recent</span>
                    </div>
                    <div className="lc-card-body p-0">
                      {data.recentProblems.length === 0 ? (
                        <div className="text-center py-12 px-4">
                          <div className="w-12 h-12 bg-[#303030] rounded-lg flex items-center justify-center mx-auto mb-3">
                            <Plus className="w-6 h-6 text-[#8a8a8a]" />
                          </div>
                          <p className="text-[#8a8a8a] text-sm mb-3">No problems logged yet</p>
                          <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-[#ffa116] text-sm font-medium hover:underline"
                          >
                            Log your first problem →
                          </button>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#3d3d3d]">
                          {data.recentProblems.slice(0, 5).map((problem) => (
                            <a
                              key={problem.id}
                              href={problem.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between px-4 py-3 hover:bg-[#303030] transition-colors group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-lg flex-shrink-0">{platformIcons[problem.platform] || '📝'}</span>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[#eff1f6] group-hover:text-[#ffa116] truncate">
                                    {problem.title}
                                  </p>
                                  <div className="flex items-center gap-2 text-xs text-[#8a8a8a]">
                                    <span className="capitalize">{problem.platform}</span>
                                    <span>•</span>
                                    <span>{new Date(problem.solvedAt).toLocaleDateString()}</span>
                                    {problem.category && (
                                      <>
                                        <span>•</span>
                                        <span className="text-[#00b8a3]">{problem.category}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-[#8a8a8a] group-hover:text-[#ffa116] flex-shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Platform Breakdown */}
                  <div className="lc-card">
                    <div className="lc-card-header">
                      <h3 className="text-sm font-medium text-[#eff1f6]">Platforms</h3>
                    </div>
                    <div className="lc-card-body">
                      {Object.keys(data.platformBreakdown).length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-12 h-12 bg-[#303030] rounded-lg flex items-center justify-center mx-auto mb-3">
                            <TrendingUp className="w-6 h-6 text-[#8a8a8a]" />
                          </div>
                          <p className="text-[#8a8a8a] text-sm">Solve problems to see stats</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {Object.entries(data.platformBreakdown)
                            .sort(([,a], [,b]) => b - a)
                            .map(([platform, count]) => {
                              const total = data.stats.totalSolved;
                              const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
                              
                              return (
                                <div key={platform}>
                                  <div className="flex justify-between mb-1.5">
                                    <div className="flex items-center gap-2">
                                      <span className="text-base">{platformIcons[platform] || '📝'}</span>
                                      <span className="text-sm font-medium text-[#eff1f6] capitalize">
                                        {platform}
                                      </span>
                                    </div>
                                    <span className="text-sm text-[#afafb3]">
                                      {count} <span className="text-[#8a8a8a]">({percentage}%)</span>
                                    </span>
                                  </div>
                                  <div className="lc-progress">
                                    <div
                                      className="lc-progress-bar bg-[#ffa116]"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <AddProblemModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchDashboard}
      />

      {isReminderOpen && (
        <ReminderSettings onClose={() => setIsReminderOpen(false)} />
      )}
    </div>
  );
}