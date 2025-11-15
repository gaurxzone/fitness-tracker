import request from 'supertest';
import app from '../../server';
import User from '../../models/User';
import Exercise from '../../models/Exercise';
import Workout from '../../models/Workout';
import * as authService from '../../services/auth.service';

describe('Workout Integration Tests', () => {
  let accessToken: string;
  let userId: string;
  let exerciseId: string;

  beforeAll(async () => {
    // Create test user and get token
    const { user, tokens } = await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    accessToken = tokens.accessToken;
    userId = user._id;

    // Create test exercise
    const exercise = await Exercise.create({
      name: 'Push Up',
      type: 'strength',
      primaryMuscleGroup: 'chest',
      defaultMetrics: { reps: true, sets: true },
      createdBy: userId,
    });
    exerciseId = exercise._id.toString();
  });

  it('should create a workout', async () => {
    const response = await request(app)
      .post('/api/v1/workouts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Morning Workout',
        description: 'A great morning routine',
        exercises: [
          {
            exerciseId,
            order: 0,
            sets: [
              { reps: 10, weightKg: 0, restSec: 60 },
              { reps: 10, weightKg: 0, restSec: 60 },
            ],
          },
        ],
        difficulty: 'beginner',
        isPublic: false,
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('title', 'Morning Workout');
  });

  it('should get user workouts', async () => {
    const response = await request(app)
      .get('/api/v1/workouts')
      .set('Authorization', `Bearer ${accessToken}`)
      .query({ ownerId: userId });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.workouts).toBeInstanceOf(Array);
  });
});

