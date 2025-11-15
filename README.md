# Fitness Tracker Backend API

Production-ready backend for Exercise & Fitness Tracker web application built with Node.js, Express, MongoDB, and TypeScript.

## Features

- ✅ RESTful API with versioning (`/api/v1`)
- ✅ JWT-based authentication (access + refresh tokens)
- ✅ Role-based access control (user, coach, admin)
- ✅ Rate limiting and input validation
- ✅ File uploads (local + S3 support)
- ✅ Real-time features via WebSocket (Socket.IO)
- ✅ Background jobs (Bull/Redis)
- ✅ Comprehensive testing (Jest + Supertest)
- ✅ Docker support with docker-compose
- ✅ CI/CD pipeline (GitHub Actions)
- ✅ OpenAPI/Swagger documentation
- ✅ Structured logging (Winston)

## Tech Stack

- **Runtime**: Node.js 18+ (LTS)
- **Framework**: Express.js
- **Database**: MongoDB 6+ with Mongoose
- **Cache/Queue**: Redis
- **Language**: TypeScript
- **Testing**: Jest + Supertest
- **Real-time**: Socket.IO
- **Jobs**: Bull (Redis-based)

## Prerequisites

- Node.js 18+ and npm 9+
- MongoDB 6+
- Redis 7+
- Docker & Docker Compose (optional, for containerized setup)

## Quick Start

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitness-tracker-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB and Redis**
   ```bash
   # Using Docker Compose
   docker-compose up -d mongo redis
   
   # Or start them manually
   ```

5. **Seed the database**
   ```bash
   npm run seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:4000`

### Docker Setup

1. **Build and start all services**
   ```bash
   docker-compose up -d
   ```

2. **Seed the database**
   ```bash
   docker-compose exec app npm run seed
   ```

3. **View logs**
   ```bash
   docker-compose logs -f app
   ```

## Environment Variables

See `.env.example` for all available environment variables. Key variables:

- `MONGODB_URI`: MongoDB connection string
- `REDIS_URL`: Redis connection URL
- `JWT_SECRET`: Secret for JWT access tokens
- `JWT_REFRESH_SECRET`: Secret for JWT refresh tokens
- `NODE_ENV`: Environment (development/production)

## API Documentation

### Swagger UI

Once the server is running, visit:
- **Local**: http://localhost:4000/api-docs
- **Production**: https://your-domain.com/api-docs

### Postman Collection

Import the Postman collection from `postman/collection.json` (if available).

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password
- `GET /api/v1/auth/me` - Get current user

### Users
- `GET /api/v1/users` - Get all users (admin)
- `GET /api/v1/users/:id` - Get user by ID
- `PATCH /api/v1/users/:id` - Update user profile
- `POST /api/v1/users/:id/avatar` - Upload avatar
- `DELETE /api/v1/users/:id` - Delete user (admin)

### Exercises
- `GET /api/v1/exercises` - Get all exercises (search, filter, paginate)
- `GET /api/v1/exercises/:id` - Get exercise by ID
- `POST /api/v1/exercises` - Create exercise (coach/admin)
- `PATCH /api/v1/exercises/:id` - Update exercise (coach/admin)
- `DELETE /api/v1/exercises/:id` - Delete exercise (admin)

### Workouts
- `GET /api/v1/workouts` - Get all workouts
- `GET /api/v1/workouts/:id` - Get workout by ID
- `POST /api/v1/workouts` - Create workout
- `PATCH /api/v1/workouts/:id` - Update workout (owner)
- `DELETE /api/v1/workouts/:id` - Delete workout (owner/admin)
- `POST /api/v1/workouts/:id/clone` - Clone workout
- `POST /api/v1/workouts/:id/publish` - Toggle public/private

### Workout Logs
- `GET /api/v1/logs` - Get workout logs (with filters)
- `GET /api/v1/logs/:id` - Get log by ID
- `POST /api/v1/logs` - Create workout log
- `PATCH /api/v1/logs/:id` - Update workout log
- `DELETE /api/v1/logs/:id` - Delete workout log

### Goals
- `GET /api/v1/goals` - Get goals
- `GET /api/v1/goals/:id` - Get goal by ID
- `POST /api/v1/goals` - Create goal
- `PATCH /api/v1/goals/:id` - Update goal
- `DELETE /api/v1/goals/:id` - Delete goal

### Social & Notifications
- `POST /api/v1/friends/:id/request` - Send friend request
- `POST /api/v1/friends/:id/accept` - Accept friend request
- `GET /api/v1/notifications` - Get notifications
- `PATCH /api/v1/notifications/:id/read` - Mark notification as read

### Analytics
- `GET /api/v1/analytics/summary` - Get analytics summary (7d/30d/custom)
- `GET /api/v1/analytics/progress?goalId=...` - Get goal progress

## Example API Requests

### Register User
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Workout (Authenticated)
```bash
curl -X POST http://localhost:4000/api/v1/workouts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "Morning Workout",
    "exercises": [
      {
        "exerciseId": "EXERCISE_ID",
        "order": 0,
        "sets": [
          {"reps": 10, "restSec": 60},
          {"reps": 10, "restSec": 60}
        ]
      }
    ],
    "difficulty": "beginner"
  }'
```

### Log Workout
```bash
curl -X POST http://localhost:4000/api/v1/logs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "date": "2024-01-15T10:00:00Z",
    "performedExercises": [
      {
        "exerciseId": "EXERCISE_ID",
        "sets": [
          {"reps": 12},
          {"reps": 12}
        ]
      }
    ],
    "caloriesBurned": 200
  }'
```

### Get Analytics Summary
```bash
curl -X GET "http://localhost:4000/api/v1/analytics/summary?period=7d" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Testing

### Run all tests
```bash
npm test
```

### Run tests with coverage
```bash
npm run test -- --coverage
```

### Run integration tests
```bash
npm run test:integration
```

### Run tests in watch mode
```bash
npm run test:watch
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm start` - Start production server
- `npm run build` - Build TypeScript to JavaScript
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix linting errors
- `npm test` - Run tests
- `npm run seed` - Seed database with sample data
- `npm run docker` - Build Docker image
- `npm run docker:compose` - Start docker-compose services

## WebSocket Events

### Client → Server
- `workout:start` - Start a live workout session
- `workout:exercise:complete` - Mark exercise as complete
- `workout:end` - End workout session
- `notification:subscribe` - Subscribe to notifications
- `presence:update` - Update user presence status

### Server → Client
- `workout:started` - Workout session started
- `workout:exercise:completed` - Exercise completed
- `workout:ended` - Workout session ended
- `notification:new` - New notification received
- `user:online` - User came online
- `user:offline` - User went offline

## Background Jobs

The application uses Bull (Redis-based) for background job processing:

- **Daily Reminders**: Sent at 8 AM to users who haven't logged workouts in 3 days
- **Weekly Digests**: Sent on Mondays at 9 AM with weekly summary
- **Analytics Calculation**: Runs daily at midnight to calculate user statistics

## Deployment

### Docker Hub

1. Build and tag the image:
   ```bash
   docker build -t your-username/fitness-tracker-backend .
   ```

2. Push to Docker Hub:
   ```bash
   docker push your-username/fitness-tracker-backend
   ```

### AWS ECS

1. Create ECR repository
2. Push Docker image to ECR
3. Create ECS task definition
4. Deploy to ECS cluster

### Heroku

1. Install Heroku CLI
2. Create Heroku app:
   ```bash
   heroku create your-app-name
   ```

3. Set environment variables:
   ```bash
   heroku config:set MONGODB_URI=...
   heroku config:set JWT_SECRET=...
   ```

4. Deploy:
   ```bash
   git push heroku main
   ```

## Security Checklist

- ✅ JWT tokens with secure secrets
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Rate limiting on all endpoints
- ✅ Input validation and sanitization
- ✅ CORS configuration
- ✅ Helmet.js security headers
- ✅ MongoDB injection prevention
- ✅ Refresh token hashing in database
- ✅ HTTPS in production (configure reverse proxy)
- ✅ Environment variable validation

## Monitoring & Observability

### Recommended Tools

- **APM**: New Relic, Datadog, or AWS X-Ray
- **Logging**: Winston (configured) → ELK Stack or CloudWatch
- **Metrics**: Prometheus + Grafana
- **Error Tracking**: Sentry

### Health Check

```bash
curl http://localhost:4000/health
```

## Database Indexes

The following indexes are created for optimal query performance:

- User: `email`, `role`, `createdAt`
- Exercise: `name` (text), `type`, `primaryMuscleGroup`
- Workout: `ownerId`, `isPublic`, `difficulty`, `createdAt`
- WorkoutLog: `userId`, `date`, `workoutId`
- Goal: `userId`, `type`, `endDate`
- Notification: `userId`, `read`, `createdAt`
- RefreshToken: `userId`, `tokenHash`, `expiresAt` (TTL)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.

---

**Note**: This is a production-ready backend. Ensure all environment variables are properly configured before deploying to production.

