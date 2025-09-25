import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ['Staff', 'Manager', 'Admin'],
      default: 'Staff',
    },
  
    department: {
      type: String,
      required: true,
      enum: ['Engineering', 'Procurement', 'HR', 'Finance', 'Safety', 'General'],
      default: 'General',
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

export default User;