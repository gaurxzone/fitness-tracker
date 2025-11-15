'use client';

import { useQuery } from 'react-query';
import { analyticsAPI } from '@/lib/api';
import Navbar from '@/components/Layout/Navbar';
import { Activity, Flame, Clock, Target } from 'lucide-react';
import { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'7d' | '30d'>('7d');

  const { data, isLoading } = useQuery(
    ['analytics-summary', period],
    () => analyticsAPI.getSummary({ params: { period } })
  );

  const summary = data?.data?.data;

  // Mock chart data (replace with real data from API)
  const weeklyData = [
    { day: 'Mon', sessions: 2, calories: 450 },
    { day: 'Tue', sessions: 1, calories: 300 },
    { day: 'Wed', sessions: 3, calories: 600 },
    { day: 'Thu', sessions: 2, calories: 400 },
    { day: 'Fri', sessions: 1, calories: 250 },
    { day: 'Sat', sessions: 2, calories: 500 },
    { day: 'Sun', sessions: 0, calories: 0 },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-heading mb-2">Analytics</h1>
            <p className="text-subheading">Track your fitness progress</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPeriod('7d')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                period === '7d'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-heading hover:bg-gray-200'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setPeriod('30d')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                period === '30d'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-heading hover:bg-gray-200'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-subheading">Loading...</div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={<Activity className="h-6 w-6" />}
                label="Total Sessions"
                value={summary?.totalSessions || 0}
              />
              <StatCard
                icon={<Flame className="h-6 w-6" />}
                label="Calories Burned"
                value={summary?.totalCalories?.toLocaleString() || '0'}
              />
              <StatCard
                icon={<Clock className="h-6 w-6" />}
                label="Total Duration"
                value={`${Math.floor((summary?.totalDuration || 0) / 60)} min`}
              />
              <StatCard
                icon={<Target className="h-6 w-6" />}
                label="Workouts Completed"
                value={summary?.workoutsCompleted || 0}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-heading mb-4">
                  Weekly Activity
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sessions" fill="#008A8D" name="Sessions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-heading mb-4">
                  Calories Burned
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="calories"
                      stroke="#008A8D"
                      strokeWidth={2}
                      name="Calories"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-2">
        <div className="text-primary">{icon}</div>
      </div>
      <p className="text-3xl font-bold text-heading mb-1">{value}</p>
      <p className="text-sm font-medium text-subheading">{label}</p>
    </div>
  );
}

