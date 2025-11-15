'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from 'react-query';
import { analyticsAPI, logsAPI, goalsAPI } from '@/lib/api';
import { Activity, Target, Flame, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import Navbar from '@/components/Layout/Navbar';

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: summary } = useQuery(
    'analytics-summary',
    () => analyticsAPI.getSummary({ params: { period: '7d' } }),
    { enabled: !!user }
  );

  const { data: recentLogs } = useQuery(
    'recent-logs',
    () => logsAPI.getAll({ params: { limit: 5 } }),
    { enabled: !!user }
  );

  const { data: goals } = useQuery(
    'active-goals',
    () => goalsAPI.getAll({ params: { active: true, limit: 3 } }),
    { enabled: !!user }
  );

  if (!user) {
    return null;
  }

  const stats = summary?.data?.data || {
    totalSessions: 0,
    totalCalories: 0,
    totalDuration: 0,
    workoutsCompleted: 0,
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-heading mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-subheading">Here's your fitness overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<Activity className="h-6 w-6" />}
            label="Workout Sessions"
            value={stats.totalSessions}
            subtitle="Last 7 days"
          />
          <StatCard
            icon={<Flame className="h-6 w-6" />}
            label="Calories Burned"
            value={stats.totalCalories.toLocaleString()}
            subtitle="Last 7 days"
          />
          <StatCard
            icon={<Target className="h-6 w-6" />}
            label="Active Goals"
            value={goals?.data?.data?.goals?.length || 0}
            subtitle="In progress"
          />
          <StatCard
            icon={<TrendingUp className="h-6 w-6" />}
            label="Workouts Completed"
            value={stats.workoutsCompleted}
            subtitle="Last 7 days"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-heading mb-4">Recent Activity</h2>
            {recentLogs?.data?.data?.logs?.length > 0 ? (
              <div className="space-y-4">
                {recentLogs.data.data.logs.map((log: any) => (
                  <div
                    key={log._id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold text-heading">
                        {format(new Date(log.date), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-sm text-subheading">
                        {log.performedExercises?.length || 0} exercises
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">
                        {log.caloriesBurned || 0} cal
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-subheading text-center py-8">No recent activity</p>
            )}
            <Link
              href="/logs"
              className="mt-4 block text-center text-primary font-semibold hover:underline"
            >
              View all logs →
            </Link>
          </div>

          {/* Active Goals */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-heading mb-4">Active Goals</h2>
            {goals?.data?.data?.goals?.length > 0 ? (
              <div className="space-y-4">
                {goals.data.data.goals.map((goal: any) => (
                  <div key={goal._id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-heading capitalize">{goal.type}</p>
                      <span className="text-sm font-semibold text-primary">
                        {Math.round(goal.progress || 0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(goal.progress || 0, 100)}%` }}
                      />
                    </div>
                    <p className="text-sm text-subheading">
                      {goal.currentValue || 0} / {goal.targetValue} {goal.unit || ''}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-subheading text-center py-8">No active goals</p>
            )}
            <Link
              href="/goals"
              className="mt-4 block text-center text-primary font-semibold hover:underline"
            >
              Manage goals →
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/workouts/new"
            className="bg-primary text-white p-6 rounded-lg text-center font-semibold hover:bg-primary-dark transition-colors"
          >
            Create New Workout
          </Link>
          <Link
            href="/logs/new"
            className="bg-gray-100 text-heading p-6 rounded-lg text-center font-semibold hover:bg-gray-200 transition-colors border-2 border-primary"
          >
            Log Workout
          </Link>
          <Link
            href="/goals/new"
            className="bg-gray-100 text-heading p-6 rounded-lg text-center font-semibold hover:bg-gray-200 transition-colors border-2 border-primary"
          >
            Set New Goal
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subtitle,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtitle: string;
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-2">
        <div className="text-primary">{icon}</div>
      </div>
      <p className="text-3xl font-bold text-heading mb-1">{value}</p>
      <p className="text-sm font-medium text-heading">{label}</p>
      <p className="text-xs text-subheading mt-1">{subtitle}</p>
    </div>
  );
}

