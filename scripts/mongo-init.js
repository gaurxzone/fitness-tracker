// MongoDB initialization script for Docker
// This script runs when MongoDB container starts for the first time

db = db.getSiblingDB('fitness-tracker');

// Create collections (Mongoose will create them automatically, but this ensures they exist)
db.createCollection('users');
db.createCollection('exercises');
db.createCollection('workouts');
db.createCollection('workoutlogs');
db.createCollection('goals');
db.createCollection('notifications');
db.createCollection('refreshtokens');
db.createCollection('friends');

print('Database initialized successfully');

