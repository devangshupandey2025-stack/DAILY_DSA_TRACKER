'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { LogOut, User, Flame, ChevronDown, Code2, Trophy, BarChart2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#282828] border-b border-[#3d3d3d]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-12">
          {/* Left side */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
                <Code2 className="w-4 h-4 text-[#1a1a1a]" />
              </div>
              <span className="text-base font-semibold text-[#eff1f6]">
                DSA Tracker
              </span>
            </Link>

            {user && (
              <div className="hidden md:flex items-center gap-1">
                <Link
                  href="/dashboard"
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    pathname === '/dashboard' 
                      ? 'text-[#eff1f6] bg-[#3d3d3d]' 
                      : 'text-[#afafb3] hover:text-[#eff1f6]'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard?tab=concepts"
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    pathname?.includes('concepts') 
                      ? 'text-[#eff1f6] bg-[#3d3d3d]' 
                      : 'text-[#afafb3] hover:text-[#eff1f6]'
                  }`}
                >
                  Concepts
                </Link>
              </div>
            )}
          </div>

          {/* Right side */}
          {user && (
            <div className="flex items-center gap-3">
              {/* Streak Badge */}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#303030] rounded-lg">
                <Flame className="w-4 h-4 text-[#ffa116]" />
                <span className="text-sm font-medium text-[#ffa116]">0</span>
              </div>

              {/* User Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[#3d3d3d] transition-colors"
                >
                  <div className="w-7 h-7 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center text-[#1a1a1a] text-sm font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className="w-4 h-4 text-[#afafb3]" />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#282828] rounded-lg border border-[#3d3d3d] shadow-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#3d3d3d]">
                      <p className="text-sm font-medium text-[#eff1f6]">{user.name}</p>
                      <p className="text-xs text-[#8a8a8a]">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        href={`/profile/${user.id}`}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-[#afafb3] hover:text-[#eff1f6] hover:bg-[#303030]"
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#ff375f] hover:bg-[#303030]"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
