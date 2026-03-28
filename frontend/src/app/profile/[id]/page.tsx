'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getProfile, ProfileData } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Heatmap from '@/components/Heatmap';
import StatsCard from '@/components/StatsCard';
import { Loader2, Calendar, Trophy } from 'lucide-react';

export default function ProfilePage() {
  const params = useParams();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile(params.id as string);
        if (res.data) {
          setProfile(res.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-500">{error || 'Profile not found'}</p>
      </div>
    );
  }

  const platformColors: Record<string, string> = {
    leetcode: 'bg-yellow-500',
    codeforces: 'bg-blue-500',
    hackerrank: 'bg-green-500',
    geeksforgeeks: 'bg-emerald-600',
    codechef: 'bg-amber-700',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4">
                {profile.user.name.charAt(0).toUpperCase()}
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {profile.user.name}
              </h1>
              <div className="flex items-center gap-4 text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(profile.user.memberSince).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  {profile.user.daysSinceJoined} days on platform
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-4xl font-bold text-orange-500">
                🔥 {profile.user.currentStreak}
              </div>
              <p className="text-gray-500 dark:text-gray-400">day streak</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            icon="🔥"
            label="Current Streak"
            value={profile.user.currentStreak}
            subtext="days"
            highlight
          />
          <StatsCard
            icon="🏆"
            label="Longest Streak"
            value={profile.user.longestStreak}
            subtext="days"
          />
          <StatsCard
            icon="📈"
            label="Total Solved"
            value={profile.stats.totalSolved}
            subtext="problems"
          />
          <StatsCard
            icon="📅"
            label="Days Active"
            value={profile.user.daysSinceJoined}
            subtext="since joining"
          />
        </div>

        {/* Heatmap */}
        <div className="mb-8">
          <Heatmap data={profile.heatmap} />
        </div>

        {/* Platform Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Platform Statistics
          </h3>
          
          {Object.keys(profile.stats.platformBreakdown).length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              No problems solved yet
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(profile.stats.platformBreakdown).map(([platform, count]) => (
                <div
                  key={platform}
                  className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className={`w-3 h-3 rounded-full ${platformColors[platform] || 'bg-gray-400'}`} />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white capitalize">
                      {platform}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {count} problem{count !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
