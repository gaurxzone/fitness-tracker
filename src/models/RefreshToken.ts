import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';

export interface IRefreshToken extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

interface IRefreshTokenModel extends Model<IRefreshToken> {
  hashToken(token: string): string;
  createToken(userId: mongoose.Types.ObjectId, expiresAt: Date): Promise<string>;
}

const RefreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // TTL index
    },
  },
  {
    timestamps: true,
  }
);

// Static method to hash token
RefreshTokenSchema.statics.hashToken = function (token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Static method to create token
RefreshTokenSchema.statics.createToken = async function (
  userId: mongoose.Types.ObjectId,
  expiresAt: Date
): Promise<string> {
  const token = crypto.randomBytes(40).toString('hex');
  const tokenHash = (this as IRefreshTokenModel).hashToken(token);

  await this.create({
    userId,
    tokenHash,
    expiresAt,
  });

  return token;
};

export default mongoose.model<IRefreshToken, IRefreshTokenModel>('RefreshToken', RefreshTokenSchema);

