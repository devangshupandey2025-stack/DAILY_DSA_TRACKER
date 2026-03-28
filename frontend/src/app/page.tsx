import Link from 'next/link';
import { Code2, Zap, BarChart3, Target, ArrowRight, Github, Trophy, Flame, CheckCircle } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#1a1a1a] overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#282828] border-b border-[#3d3d3d]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Code2 className="w-5 h-5 text-[#1a1a1a]" />
            </div>
            <span className="text-lg font-semibold text-[#eff1f6]">
              DSA Tracker
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-[#afafb3] hover:text-[#eff1f6] font-medium transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="btn-primary"
            >
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Left - Text Content */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#282828] border border-[#3d3d3d] rounded text-sm mb-6">
                <span className="w-2 h-2 bg-[#00b8a3] rounded-full animate-pulse" />
                <span className="text-[#afafb3]">Track • Streak • Grow</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#eff1f6] mb-6 leading-tight">
                A Better Way to
                <br />
                <span className="text-[#ffa116]">Track Your DSA</span>
              </h1>

              <p className="text-lg text-[#afafb3] max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                Log problems from any platform, maintain daily streaks, and visualize your progress with AI-powered categorization.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <Link href="/signup" className="btn-primary flex items-center gap-2 px-6 py-3">
                  Start Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/login" className="btn-secondary flex items-center gap-2 px-6 py-3">
                  Sign In
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-center lg:justify-start gap-8 mt-10 pt-8 border-t border-[#3d3d3d]">
                <div>
                  <div className="text-2xl font-bold text-[#eff1f6]">5+</div>
                  <div className="text-sm text-[#8a8a8a]">Platforms</div>
                </div>
                <div className="w-px h-10 bg-[#3d3d3d]" />
                <div>
                  <div className="text-2xl font-bold text-[#eff1f6]">AI</div>
                  <div className="text-sm text-[#8a8a8a]">Categorization</div>
                </div>
                <div className="w-px h-10 bg-[#3d3d3d]" />
                <div>
                  <div className="text-2xl font-bold text-[#eff1f6]">Free</div>
                  <div className="text-sm text-[#8a8a8a]">Forever</div>
                </div>
              </div>
            </div>

            {/* Right - Dashboard Preview */}
            <div className="flex-1 w-full max-w-lg">
              <div className="bg-[#282828] rounded-lg border border-[#3d3d3d] p-4 shadow-2xl">
                {/* Mini Dashboard Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded" />
                    <span className="text-sm font-medium text-[#eff1f6]">Dashboard</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-[#303030] rounded">
                    <Flame className="w-3.5 h-3.5 text-[#ffa116]" />
                    <span className="text-sm font-bold text-[#ffa116]">15</span>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-[#303030] rounded p-2.5 text-center">
                    <div className="text-xl font-bold text-[#eff1f6]">247</div>
                    <div className="text-[10px] text-[#8a8a8a]">Solved</div>
                  </div>
                  <div className="bg-[#303030] rounded p-2.5 text-center">
                    <div className="text-xl font-bold text-[#00b8a3]">82</div>
                    <div className="text-[10px] text-[#8a8a8a]">Easy</div>
                  </div>
                  <div className="bg-[#303030] rounded p-2.5 text-center">
                    <div className="text-xl font-bold text-[#ffc01e]">124</div>
                    <div className="text-[10px] text-[#8a8a8a]">Medium</div>
                  </div>
                </div>

                {/* Mock Heatmap */}
                <div className="bg-[#1a1a1a] rounded p-3">
                  <div className="text-[10px] text-[#8a8a8a] mb-2">Activity</div>
                  <div className="flex gap-[2px] overflow-hidden">
                    {Array.from({ length: 20 }).map((_, weekIndex) => (
                      <div key={weekIndex} className="flex flex-col gap-[2px]">
                        {Array.from({ length: 7 }).map((_, dayIndex) => {
                          const intensity = Math.random();
                          let colorClass = 'bg-[#303030]';
                          if (intensity > 0.8) colorClass = 'bg-[#39d353]';
                          else if (intensity > 0.6) colorClass = 'bg-[#26a641]';
                          else if (intensity > 0.4) colorClass = 'bg-[#006d32]';
                          else if (intensity > 0.2) colorClass = 'bg-[#0e4429]';
                          return (
                            <div key={dayIndex} className={`w-2 h-2 rounded-sm ${colorClass}`} />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-[#282828]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-[#eff1f6] mb-3">
              Everything You Need
            </h2>
            <p className="text-[#afafb3] max-w-xl mx-auto">
              Built for developers who want to track their DSA practice efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: Zap,
                title: 'Quick Logging',
                description: 'Paste URL, auto-detect platform & title. Log in seconds.',
                color: 'text-[#ffa116]',
                bg: 'bg-[#ffa116]/10',
              },
              {
                icon: Flame,
                title: 'Streak System',
                description: 'Daily streaks to keep you motivated and consistent.',
                color: 'text-[#ff375f]',
                bg: 'bg-[#ff375f]/10',
              },
              {
                icon: BarChart3,
                title: 'Visual Progress',
                description: 'GitHub-style heatmap shows your consistency at a glance.',
                color: 'text-[#00b8a3]',
                bg: 'bg-[#00b8a3]/10',
              },
              {
                icon: Target,
                title: 'AI Categorization',
                description: 'Auto-categorize problems by topic, difficulty, and concept.',
                color: 'text-[#ffc01e]',
                bg: 'bg-[#ffc01e]/10',
              },
              {
                icon: Code2,
                title: 'Multi-Platform',
                description: 'LeetCode, Codeforces, HackerRank, GFG, CodeChef.',
                color: 'text-[#0a84ff]',
                bg: 'bg-[#0a84ff]/10',
              },
              {
                icon: Trophy,
                title: 'Concept Tracking',
                description: 'Track problems by category to find your weak areas.',
                color: 'text-[#a855f7]',
                bg: 'bg-[#a855f7]/10',
              },
            ].map((feature, index) => (
              <div key={index} className="bg-[#1a1a1a] rounded-lg p-5 border border-[#3d3d3d] hover:border-[#4d4d4d] transition-colors">
                <div className={`w-10 h-10 ${feature.bg} rounded-lg flex items-center justify-center mb-3`}>
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="text-base font-semibold text-[#eff1f6] mb-1.5">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#8a8a8a] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-xs font-medium text-[#8a8a8a] mb-6 uppercase tracking-wider">
            Works with your favorite platforms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {['LeetCode', 'Codeforces', 'HackerRank', 'GeeksForGeeks', 'CodeChef'].map((platform) => (
              <div
                key={platform}
                className="text-base font-medium text-[#8a8a8a] hover:text-[#eff1f6] transition-colors"
              >
                {platform}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-r from-[#ffa116]/20 to-[#ff6b35]/20 rounded-lg p-8 border border-[#ffa116]/30">
            <h2 className="text-2xl font-bold text-[#eff1f6] mb-3">
              Start Tracking Today
            </h2>
            <p className="text-[#afafb3] mb-6">
              Join developers who are leveling up their DSA skills one problem at a time.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 btn-primary px-8 py-3"
            >
              Get Started — It&apos;s Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-[#3d3d3d]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Code2 className="w-3.5 h-3.5 text-[#1a1a1a]" />
            </div>
            <span className="font-medium text-[#8a8a8a]">DSA Tracker</span>
          </div>
          <p className="text-sm text-[#8a8a8a]">
            Built for developers. Track smart. 🔥
          </p>
        </div>
      </footer>
    </main>
  );
}
