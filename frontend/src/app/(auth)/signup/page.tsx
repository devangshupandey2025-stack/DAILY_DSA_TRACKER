'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signup as apiSignup } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Code2, User, Mail, Lock, ArrowRight, Loader2, Check } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await apiSignup(name, email, password);
      if (res.data) {
        login(res.data.token, res.data.user);
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    'Track problems from 5+ platforms',
    'AI-powered categorization',
    'Maintain daily streaks',
    'Visualize your progress',
  ];

  return (
    <main className="min-h-screen bg-[#1a1a1a] flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 order-2 lg:order-1">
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
            <h1 className="text-2xl font-bold text-[#eff1f6] mb-2">Create Account</h1>
            <p className="text-[#8a8a8a]">Start your DSA journey</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-[#ff375f]/10 border border-[#ff375f]/30 rounded text-[#ff375f] text-sm">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#afafb3]">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8a8a]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="input-modern pl-10"
                  placeholder="John Doe"
                />
              </div>
            </div>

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
                  minLength={6}
                  className="input-modern pl-10"
                  placeholder="••••••••"
                />
              </div>
              <p className="text-xs text-[#8a8a8a]">Minimum 6 characters</p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[#8a8a8a]">
            Already have an account?{' '}
            <Link href="/login" className="text-[#ffa116] hover:text-[#ffb84d] font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#282828] p-12 flex-col justify-between relative order-1 lg:order-2 border-l border-[#3d3d3d]">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Code2 className="w-6 h-6 text-[#1a1a1a]" />
            </div>
            <span className="text-xl font-semibold text-[#eff1f6]">DSA Tracker</span>
          </Link>
        </div>
        
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[#eff1f6]">
            Level up your problem-solving skills
          </h2>
          <ul className="space-y-3">
            {benefits.map((benefit, i) => (
              <li key={i} className="flex items-center gap-3 text-[#afafb3]">
                <div className="w-5 h-5 bg-[#00b8a3]/20 rounded flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-[#00b8a3]" />
                </div>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <div className="bg-[#1a1a1a] rounded-lg border border-[#3d3d3d] p-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🔥</span>
              <div>
                <div className="text-xl font-bold text-[#ffa116]">32</div>
                <div className="text-xs text-[#8a8a8a]">day streak</div>
              </div>
            </div>
            <p className="text-sm text-[#afafb3] mb-3">
              &quot;This app helped me stay consistent with my DSA practice.&quot;
            </p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded-full" />
              <div>
                <div className="text-sm font-medium text-[#eff1f6]">Sarah Chen</div>
                <div className="text-xs text-[#8a8a8a]">Software Engineer</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
