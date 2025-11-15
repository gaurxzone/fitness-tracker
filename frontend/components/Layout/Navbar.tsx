'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Activity, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Activity className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-heading">Fitness Tracker</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <>
                <Link
                  href="/dashboard"
                  className="text-subheading hover:text-primary transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/workouts"
                  className="text-subheading hover:text-primary transition-colors"
                >
                  Workouts
                </Link>
                <Link
                  href="/logs"
                  className="text-subheading hover:text-primary transition-colors"
                >
                  Logs
                </Link>
                <Link
                  href="/goals"
                  className="text-subheading hover:text-primary transition-colors"
                >
                  Goals
                </Link>
                <Link
                  href="/analytics"
                  className="text-subheading hover:text-primary transition-colors"
                >
                  Analytics
                </Link>
                
                {user.plan && (
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary">
                    {user.plan.toUpperCase()}
                  </span>
                )}

                <div className="flex items-center space-x-2 pl-4 border-l border-gray-200">
                  <User className="h-5 w-5 text-subheading" />
                  <span className="text-sm text-heading">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-subheading hover:text-primary transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

