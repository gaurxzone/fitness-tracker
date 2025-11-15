'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, Target, TrendingUp, Zap } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return null; // Will redirect or show dashboard
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-heading mb-6">
            Track Your Fitness Journey
          </h1>
          <p className="text-xl text-subheading mb-8 max-w-2xl mx-auto">
            Set goals, log workouts, and monitor your progress with our comprehensive fitness tracking platform.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/register"
              className="bg-primary text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="bg-white text-primary px-8 py-4 rounded-lg font-semibold border-2 border-primary hover:bg-gray-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Activity className="h-8 w-8 text-primary" />}
            title="Workout Tracking"
            description="Log your exercises, track sets and reps, and monitor your progress over time."
          />
          <FeatureCard
            icon={<Target className="h-8 w-8 text-primary" />}
            title="Goal Setting"
            description="Set and track fitness goals with detailed progress monitoring and analytics."
          />
          <FeatureCard
            icon={<TrendingUp className="h-8 w-8 text-primary" />}
            title="Analytics"
            description="Comprehensive analytics and insights to help you understand your fitness journey."
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center p-6">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-heading mb-2">{title}</h3>
      <p className="text-subheading">{description}</p>
    </div>
  );
}

