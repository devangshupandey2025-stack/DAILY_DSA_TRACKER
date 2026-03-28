'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login as apiLogin } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Code2, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await apiLogin(email, password);
      if (res.data) {
        login(res.data.token, res.data.user);
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#1a1a1a] flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#282828] p-12 flex-col justify-between relative border-r border-[#3d3d3d]">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Code2 className="w-6 h-6 text-[#1a1a1a]" />
            </div>
            <span className="text-xl font-semibold text-[#eff1f6]">DSA Tracker</span>
          </Link>
        </div>
        
        <div>
          <blockquote className="text-xl text-[#afafb3] mb-4 leading-relaxed">
            &quot;The best time to plant a tree was 20 years ago. The second best time is now.&quot;
          </blockquote>
          <p className="text-[#8a8a8a]">— Chinese Proverb</p>
        </div>
        
        <div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {['🧑‍💻', '👨‍💻', '👩‍💻', '🧑‍🎓'].map((emoji, i) => (
                <div key={i} className="w-8 h-8 bg-[#303030] rounded-full flex items-center justify-center text-sm border-2 border-[#282828]">
                  {emoji}
                </div>
              ))}
            </div>
            <p className="text-[#8a8a8a] text-sm">
              Join developers tracking their DSA journey
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
                <Code2 className="w-5 h-5 text-[#1a1a1a]" />
              </div>
              <span className="text-lg font-semibold text-[#eff1f6]">DSA Tracker</span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-[#eff1f6] mb-2">Sign In</h1>
            <p className="text-[#8a8a8a]">Continue your streak</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-[#ff375f]/10 border border-[#ff375f]/30 rounded text-[#ff375f] text-sm">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#afafb3]">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8a8a]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-modern pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#afafb3]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8a8a]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-modern pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[#8a8a8a]">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-[#ffa116] hover:text-[#ffb84d] font-medium">
              Register
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
