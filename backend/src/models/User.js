import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      minlength: [20, 'Name must be at least 20 characters long'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [255, 'Email cannot exceed 255 characters'],
      match: [EMAIL_REGEX, 'Invalid email address format'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      maxlength: [400, 'Address cannot exceed 400 characters'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'],
        message: 'Role must be ADMIN, NORMAL_USER, or STORE_OWNER',
      },
      default: 'NORMAL_USER',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.index({ role: 1 });

export const User = mongoose.model('User', userSchema);
export default User;
