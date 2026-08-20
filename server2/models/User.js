import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * User Schema Definition for MongoDB
 * 
 * Fields:
 * - name: Full name of the registered user/admin
 * - email: Unique, normalized email address (indexed for fast login lookups)
 * - passwordHash: Salted bcrypt hashed password (excluded by default from queries via select: false)
 * - role: User authorization tier ('user' or 'admin')
 * - solvedQuestions: Array of Question ObjectIds successfully passed by this user
 * - isBlocked: Administrative ban flag (true = account suspended)
 * - resetPasswordToken: 6-digit verification code for password reset
 * - resetPasswordExpires: Expiration timestamp for password reset token (15 mins)
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'User email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Never expose passwordHash in standard queries for security
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      required: true,
      index: true,
    },
    solvedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    isBlocked: {
      type: Boolean,
      default: false,
    },
    resetPasswordToken: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true, // Automatically creates createdAt and updatedAt fields
  }
);

/**
 * Instance Method: Compare candidate plaintext password against stored bcrypt hash
 * @param {string} enteredPassword - Plaintext password provided during login
 * @returns {Promise<boolean>} - Resolves to true if password matches hash, false otherwise
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
export default User;
