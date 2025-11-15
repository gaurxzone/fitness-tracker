import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'coach' | 'admin';
  birthdate?: Date;
  gender?: 'male' | 'female' | 'other';
  heightCm?: number;
  weightKg?: number;
  avatarUrl?: string;
  preferredUnits: 'metric' | 'imperial';
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: ['user', 'coach', 'admin'],
      default: 'user',
      index: true,
    },
    birthdate: {
      type: Date,
      validate: {
        validator: (value: Date) => value < new Date(),
        message: 'Birthdate must be in the past',
      },
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    heightCm: {
      type: Number,
      min: [50, 'Height must be at least 50cm'],
      max: [300, 'Height cannot exceed 300cm'],
    },
    weightKg: {
      type: Number,
      min: [20, 'Weight must be at least 20kg'],
      max: [500, 'Weight cannot exceed 500kg'],
    },
    avatarUrl: {
      type: String,
    },
    preferredUnits: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric',
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for frequent queries
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for BMI calculation
UserSchema.virtual('bmi').get(function (this: IUser) {
  if (this.heightCm && this.weightKg) {
    const heightM = this.heightCm / 100;
    return (this.weightKg / (heightM * heightM)).toFixed(2);
  }
  return null;
});

// Ensure virtuals are included in JSON
UserSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model<IUser>('User', UserSchema);

