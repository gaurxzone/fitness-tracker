'use client';

import { useQuery } from 'react-query';
import { workoutsAPI } from '@/lib/api';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Layout/Navbar';
import { useState } from 'react';

export default function WorkoutsPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery(
    ['workouts', search],
    () => workoutsAPI.getAll({ params: { search, limit: 20 } })
  );

  const workouts = data?.data?.data?.workouts || [];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-heading mb-2">Workouts</h1>
            <p className="text-subheading">Manage your workout routines</p>
          </div>
          <Link
            href="/workouts/new"
            className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>New Workout</span>
          </Link>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-subheading" />
            <input
              type="text"
              placeholder="Search workouts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-subheading">Loading...</div>
        ) : workouts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workouts.map((workout: any) => (
              <Link
                key={workout._id}
                href={`/workouts/${workout._id}`}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:border-primary transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-heading">{workout.title}</h3>
                  <span className="px-2 py-1 text-xs font-semibold rounded bg-primary/10 text-primary capitalize">
                    {workout.difficulty}
                  </span>
                </div>
                {workout.description && (
                  <p className="text-subheading text-sm mb-4 line-clamp-2">
                    {workout.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-subheading">
                    {workout.exercises?.length || 0} exercises
                  </span>
                  {workout.estimatedCalories && (
                    <span className="text-primary font-semibold">
                      {workout.estimatedCalories} cal
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-subheading mb-4">No workouts found</p>
            <Link
              href="/workouts/new"
              className="text-primary font-semibold hover:underline"
            >
              Create your first workout →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

