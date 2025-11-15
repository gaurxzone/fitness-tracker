import mongoose from 'mongoose';
import config from '../config';

/**
 * Setup integration test database
 * Uses actual MongoDB connection (configure via env)
 */
beforeAll(async () => {
  const testDbUri = process.env.TEST_MONGODB_URI || config.mongodb.uri.replace('fitness-tracker', 'fitness-tracker-test');
  await mongoose.connect(testDbUri);
});

/**
 * Cleanup integration test database
 */
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

/**
 * Clear database between tests
 */
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

