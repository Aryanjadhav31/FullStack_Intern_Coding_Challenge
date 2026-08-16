import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Store name is required'],
      maxlength: [60, 'Store name cannot exceed 60 characters'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Store email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [255, 'Store email cannot exceed 255 characters'],
      match: [EMAIL_REGEX, 'Invalid email address format'],
    },
    address: {
      type: String,
      required: [true, 'Store address is required'],
      maxlength: [400, 'Store address cannot exceed 400 characters'],
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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

storeSchema.index({ ownerId: 1 });

export const Store = mongoose.model('Store', storeSchema);
export default Store;
