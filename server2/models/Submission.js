import mongoose from 'mongoose';

/**
 * Code Submission Log Schema for MongoDB
 * 
 * Tracks historical code executions and verdicts submitted by users.
 * 
 * Fields:
 * - userId: Reference ObjectId of the submitting User document
 * - questionId: Reference ObjectId of the target Question document
 * - language: Programming language submitted ('java', 'python', 'javascript')
 * - code: Exact source code submitted by the user
 * - status: Verdict outcome ('Passed', 'Failed', 'ACCEPTED', 'WRONG_ANSWER', 'COMPILATION_ERROR', 'RUNTIME_ERROR', 'TIMEOUT')
 * - runtime: Code execution duration in milliseconds
 * - memory: Memory consumption footprint
 * - submittedAt: Submission timestamp
 */
const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: [true, 'Question ID is required'],
      index: true,
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      lowercase: true,
    },
    code: {
      type: String,
      required: [true, 'Submission code is required'],
    },
    status: {
      type: String,
      required: [true, 'Submission status is required'],
      enum: ['Passed', 'Failed', 'Error', 'In Progress', 'ACCEPTED', 'WRONG_ANSWER', 'COMPILATION_ERROR', 'RUNTIME_ERROR', 'TIMEOUT'],
    },
    runtime: {
      type: Number, // Execution time in milliseconds
      default: 0,
    },
    memory: {
      type: Number, // Memory consumption metric
      default: 0,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Automatically populates createdAt and updatedAt timestamps
  }
);

// MongoDB Compound Index for retrieving user submission history sorted by latest first
submissionSchema.index({ userId: 1, questionId: 1, createdAt: -1 });

export const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;
