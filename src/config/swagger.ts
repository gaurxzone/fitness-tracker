import swaggerJsdoc from 'swagger-jsdoc';
import config from './index';

/**
 * Swagger/OpenAPI configuration
 */

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fitness Tracker API',
      version: '1.0.0',
      description: 'Production-ready backend API for Exercise & Fitness Tracker',
      contact: {
        name: 'API Support',
        email: 'support@fitness-tracker.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Development server',
      },
      {
        url: config.app.baseUrl,
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['user', 'coach', 'admin'] },
            birthdate: { type: 'string', format: 'date' },
            gender: { type: 'string', enum: ['male', 'female', 'other'] },
            heightCm: { type: 'number' },
            weightKg: { type: 'number' },
            avatarUrl: { type: 'string' },
            preferredUnits: { type: 'string', enum: ['metric', 'imperial'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Exercise: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            type: { type: 'string', enum: ['cardio', 'strength', 'flexibility', 'balance'] },
            description: { type: 'string' },
            primaryMuscleGroup: { type: 'string' },
            equipment: { type: 'array', items: { type: 'string' } },
          },
        },
        Workout: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            exercises: { type: 'array' },
            tags: { type: 'array', items: { type: 'string' } },
            isPublic: { type: 'boolean' },
            difficulty: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
            estimatedCalories: { type: 'number' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                code: { type: 'string' },
              },
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
    apis: ['./src/routes/*.ts'], // Path to API files
};

export const swaggerSpec = swaggerJsdoc(options);

