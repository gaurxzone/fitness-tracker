import Exercise from '../models/Exercise';
import { NotFoundError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';

/**
 * Exercise Service
 * Handles exercise CRUD operations
 */

export interface CreateExerciseData {
  name: string;
  type: 'cardio' | 'strength' | 'flexibility' | 'balance';
  description?: string;
  defaultMetrics: {
    reps?: boolean;
    sets?: boolean;
    duration?: boolean;
    distance?: boolean;
    weight?: boolean;
  };
  primaryMuscleGroup: string;
  equipment?: string[];
  videoUrl?: string;
}

export interface UpdateExerciseData extends Partial<CreateExerciseData> {}

/**
 * Get all exercises with filters and pagination
 */
export const getExercises = async (
  filters: {
    type?: string;
    muscleGroup?: string;
    search?: string;
  },
  pagination: {
    page: number;
    limit: number;
    skip: number;
  },
  sort: {
    field: string;
    order: 1 | -1;
  }
): Promise<{ exercises: any[]; total: number; page: number; limit: number }> => {
  const query: any = {};

  if (filters.type) {
    query.type = filters.type;
  }

  if (filters.muscleGroup) {
    query.primaryMuscleGroup = { $regex: filters.muscleGroup, $options: 'i' };
  }

  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  const sortOption: any = {};
  if (filters.search) {
    sortOption.score = { $meta: 'textScore' };
  }
  sortOption[sort.field] = sort.order;

  const [exercises, total] = await Promise.all([
    Exercise.find(query)
      .sort(sortOption)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('createdBy', 'name email')
      .lean(),
    Exercise.countDocuments(query),
  ]);

  return {
    exercises,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Get exercise by ID
 */
export const getExerciseById = async (exerciseId: string): Promise<any> => {
  const exercise = await Exercise.findById(exerciseId).populate('createdBy', 'name email');
  if (!exercise) {
    throw new NotFoundError('Exercise not found');
  }
  return exercise.toJSON();
};

/**
 * Create new exercise
 */
export const createExercise = async (
  data: CreateExerciseData,
  createdBy: string
): Promise<any> => {
  const exercise = await Exercise.create({
    ...data,
    createdBy,
  });

  logger.info(`Exercise created: ${exercise.name} by ${createdBy}`);

  return exercise.toJSON();
};

/**
 * Update exercise
 */
export const updateExercise = async (
  exerciseId: string,
  data: UpdateExerciseData,
  requesterRole: string
): Promise<any> => {
  if (requesterRole !== 'coach' && requesterRole !== 'admin') {
    throw new AuthorizationError('Only coaches and admins can update exercises');
  }

  const exercise = await Exercise.findByIdAndUpdate(exerciseId, data, {
    new: true,
    runValidators: true,
  });

  if (!exercise) {
    throw new NotFoundError('Exercise not found');
  }

  logger.info(`Exercise updated: ${exercise.name}`);

  return exercise.toJSON();
};

/**
 * Delete exercise
 */
export const deleteExercise = async (exerciseId: string, requesterRole: string): Promise<void> => {
  if (requesterRole !== 'admin') {
    throw new AuthorizationError('Only admins can delete exercises');
  }

  const exercise = await Exercise.findByIdAndDelete(exerciseId);
  if (!exercise) {
    throw new NotFoundError('Exercise not found');
  }

  logger.info(`Exercise deleted: ${exercise.name}`);
};

