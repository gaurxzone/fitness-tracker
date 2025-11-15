import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import config from '../config';
import { connectDatabase } from '../config/database';
import User from '../models/User';
import Exercise from '../models/Exercise';
import Workout from '../models/Workout';
import WorkoutLog from '../models/WorkoutLog';
import Goal from '../models/Goal';
import logger from '../utils/logger';

/**
 * Seed script to populate database with sample data
 */

const seedData = async (): Promise<void> => {
  try {
    await connectDatabase();

    // Clear existing data
    await User.deleteMany({});
    await Exercise.deleteMany({});
    await Workout.deleteMany({});
    await WorkoutLog.deleteMany({});
    await Goal.deleteMany({});

    logger.info('Cleared existing data');

    // Create users
    const passwordHash = await bcrypt.hash('password123', config.bcrypt.saltRounds);

    const users = await User.insertMany([
      {
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash,
        role: 'user',
        birthdate: new Date('1990-01-15'),
        gender: 'male',
        heightCm: 180,
        weightKg: 75,
        preferredUnits: 'metric',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        passwordHash,
        role: 'coach',
        birthdate: new Date('1985-05-20'),
        gender: 'female',
        heightCm: 165,
        weightKg: 60,
        preferredUnits: 'metric',
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash,
        role: 'admin',
        preferredUnits: 'metric',
      },
    ]);

    logger.info(`Created ${users.length} users`);

    // Create exercises
    const exercises = await Exercise.insertMany([
      {
        name: 'Push Up',
        type: 'strength',
        description: 'Classic upper body exercise',
        defaultMetrics: { reps: true, sets: true },
        primaryMuscleGroup: 'chest',
        equipment: [],
        createdBy: users[1]._id, // Created by coach
      },
      {
        name: 'Running',
        type: 'cardio',
        description: 'Cardiovascular exercise',
        defaultMetrics: { duration: true, distance: true },
        primaryMuscleGroup: 'legs',
        equipment: [],
        createdBy: users[1]._id,
      },
      {
        name: 'Squat',
        type: 'strength',
        description: 'Lower body strength exercise',
        defaultMetrics: { reps: true, sets: true, weight: true },
        primaryMuscleGroup: 'legs',
        equipment: ['barbell'],
        createdBy: users[1]._id,
      },
      {
        name: 'Plank',
        type: 'strength',
        description: 'Core strengthening exercise',
        defaultMetrics: { duration: true },
        primaryMuscleGroup: 'core',
        equipment: [],
        createdBy: users[1]._id,
      },
    ]);

    logger.info(`Created ${exercises.length} exercises`);

    // Create workouts
    const workouts = await Workout.insertMany([
      {
        ownerId: users[0]._id,
        title: 'Morning Strength Routine',
        description: 'A quick strength workout to start the day',
        exercises: [
          {
            exerciseId: exercises[0]._id,
            order: 0,
            sets: [
              { reps: 10, restSec: 60 },
              { reps: 10, restSec: 60 },
              { reps: 8, restSec: 60 },
            ],
          },
          {
            exerciseId: exercises[2]._id,
            order: 1,
            sets: [
              { reps: 12, weightKg: 20, restSec: 90 },
              { reps: 10, weightKg: 20, restSec: 90 },
            ],
          },
        ],
        tags: ['strength', 'morning'],
        isPublic: true,
        difficulty: 'beginner',
        estimatedCalories: 200,
      },
      {
        ownerId: users[0]._id,
        title: 'Cardio Blast',
        description: 'High-intensity cardio session',
        exercises: [
          {
            exerciseId: exercises[1]._id,
            order: 0,
            sets: [],
            durationSec: 1800, // 30 minutes
          },
        ],
        tags: ['cardio', 'hiit'],
        isPublic: true,
        difficulty: 'intermediate',
        estimatedCalories: 350,
      },
    ]);

    logger.info(`Created ${workouts.length} workouts`);

    // Create workout logs
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    await WorkoutLog.insertMany([
      {
        userId: users[0]._id,
        workoutId: workouts[0]._id,
        date: today,
        performedExercises: [
          {
            exerciseId: exercises[0]._id,
            sets: [
              { reps: 12 },
              { reps: 12 },
              { reps: 10 },
            ],
          },
          {
            exerciseId: exercises[2]._id,
            sets: [
              { reps: 12, weightKg: 20 },
              { reps: 10, weightKg: 20 },
            ],
          },
        ],
        caloriesBurned: 220,
        heartRateAvg: 140,
      },
      {
        userId: users[0]._id,
        workoutId: workouts[1]._id,
        date: yesterday,
        performedExercises: [
          {
            exerciseId: exercises[1]._id,
            sets: [],
            durationSec: 1800,
          },
        ],
        caloriesBurned: 380,
        heartRateAvg: 160,
      },
    ]);

    logger.info('Created workout logs');

    // Create goals
    await Goal.insertMany([
      {
        userId: users[0]._id,
        type: 'weight',
        targetValue: 70,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-06-30'),
        currentValue: 75,
        unit: 'kg',
        description: 'Lose 5kg by mid-year',
      },
      {
        userId: users[0]._id,
        type: 'consistency',
        targetValue: 4, // 4 workouts per week
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        unit: 'workouts/week',
        description: 'Maintain consistent workout schedule',
      },
    ]);

    logger.info('Created goals');

    logger.info('Seed data created successfully!');
    logger.info('\nTest credentials:');
    logger.info('User: john@example.com / password123');
    logger.info('Coach: jane@example.com / password123');
    logger.info('Admin: admin@example.com / password123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

