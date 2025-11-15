import mongoose, { Schema, Document } from 'mongoose';

export interface IFriend extends Document {
  requesterId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
  updatedAt: Date;
}

const FriendSchema = new Schema<IFriend>(
  {
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'blocked'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique friendship pairs
FriendSchema.index({ requesterId: 1, recipientId: 1 }, { unique: true });

// Index for querying friends
FriendSchema.index({ requesterId: 1, status: 1 });
FriendSchema.index({ recipientId: 1, status: 1 });

// Prevent self-friending
FriendSchema.pre('save', function (next) {
  if (this.requesterId.toString() === this.recipientId.toString()) {
    next(new Error('Cannot friend yourself'));
  } else {
    next();
  }
});

export default mongoose.model<IFriend>('Friend', FriendSchema);

