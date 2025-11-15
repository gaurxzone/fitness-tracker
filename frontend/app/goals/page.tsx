'use client';

import { useQuery } from 'react-query';
import { goalsAPI } from '@/lib/api';
import { Plus, Target, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Layout/Navbar';
import { format } from 'date-fns';

export default function GoalsPage() {
  const { data, isLoading } = useQuery('goals', () =>
    goalsAPI.getAll({ params: { limit: 50 } })
  );

  const goals = data?.data?.data?.goals || [];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-heading mb-2">Goals</h1>
            <p className="text-subheading">Set and track your fitness objectives</p>
          </div>
          <Link
            href="/goals/new"
            className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>New Goal</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-subheading">Loading...</div>
        ) : goals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((goal: any) => (
              <div
                key={goal._id}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Target className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-heading capitalize">
                        {goal.type} Goal
                      </h3>
                      {goal.description && (
                        <p className="text-sm text-subheading">{goal.description}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-subheading">Progress</span>
                    <span className="text-sm font-semibold text-primary">
                      {Math.round(goal.progress || 0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-primary h-3 rounded-full transition-all"
                      style={{ width: `${Math.min(goal.progress || 0, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-sm">
                    <span className="text-subheading">
                      {goal.currentValue || 0} {goal.unit || ''}
                    </span>
                    <span className="text-heading font-semibold">
                      Target: {goal.targetValue} {goal.unit || ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-subheading pt-4 border-t border-gray-200">
                  <span>
                    Start: {format(new Date(goal.startDate), 'MMM dd, yyyy')}
                  </span>
                  <span>
                    End: {format(new Date(goal.endDate), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Target className="h-16 w-16 text-subheading mx-auto mb-4 opacity-50" />
            <p className="text-subheading mb-4">No goals set yet</p>
            <Link
              href="/goals/new"
              className="text-primary font-semibold hover:underline"
            >
              Set your first goal →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

