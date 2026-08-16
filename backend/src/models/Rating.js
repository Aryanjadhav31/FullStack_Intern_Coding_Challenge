import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'Store ID is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating score is required'],
      min: [1, 'Rating score must be at least 1'],
      max: [5, 'Rating score cannot exceed 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating score must be an integer',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound unique index ensuring 1 rating per user per store
ratingSchema.index({ userId: 1, storeId: 1 }, { unique: true });
ratingSchema.index({ storeId: 1 });
ratingSchema.index({ userId: 1 });

export const Rating = mongoose.model('Rating', ratingSchema);
export default Rating;
