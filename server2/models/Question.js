import mongoose from 'mongoose';

/**
 * Example Sub-Schema for coding problem problem statements
 * Contains sample input, expected output, and explanation text for users
 */
const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Test Case Sub-Schema for code execution validation
 * Used by backend runner harness to verify student code outputs
 */
const testCaseSchema = new mongoose.Schema(
  {
    id: { type: Number },
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
  },
  { _id: false }
);

/**
 * Main Coding Question Schema for MongoDB
 * 
 * Fields:
 * - title: Human readable problem title (e.g., "Two Sum")
 * - slug: Unique URL-friendly slug identifier (e.g., "java-two-sum")
 * - topic: Categorization tag (e.g., "Arrays", "String", "Dynamic Programming")
 * - language: Target programming language ('java', 'python', 'javascript')
 * - difficulty: Difficulty tier ('easy', 'medium', 'hard')
 * - status: Visibility state ('published' for live practice, 'draft' for admin review)
 * - description: Full problem prompt markdown description
 * - tags: Array of search keywords/tags
 * - examples: List of user-facing problem examples
 * - constraints: Technical problem constraints (e.g., "1 <= N <= 10^5")
 * - starterCode: Initial boilerplate code provided in the IDE
 * - solution: Reference official solution code
 * - timeComplexity / spaceComplexity: Big-O algorithm complexity bounds
 * - testCases: Secret automated test cases for verifying solutions
 */
const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Question title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic/Category is required'],
      trim: true,
      index: true,
      default: 'Arrays',
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      lowercase: true,
      index: true,
      default: 'javascript',
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty level is required'],
      enum: ['easy', 'medium', 'hard'],
      lowercase: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Question description is required'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    examples: [exampleSchema],
    constraints: [
      {
        type: String,
      },
    ],
    starterCode: {
      type: String,
      required: [true, 'Starter code is required'],
    },
    solution: {
      type: String,
      required: [true, 'Solution code is required'],
    },
    timeComplexity: {
      type: String,
      default: 'O(N)',
    },
    spaceComplexity: {
      type: String,
      default: 'O(1)',
    },
    solutionExplanation: {
      type: String,
      default: 'Optimal algorithmic approach.',
    },
    testCases: [testCaseSchema],
  },
  {
    timestamps: true, // Auto-manages createdAt and updatedAt timestamps
  }
);

// Compound MongoDB Indexes for high-performance query filtering
questionSchema.index({ topic: 1, difficulty: 1, status: 1 });
questionSchema.index({ language: 1, difficulty: 1 });

export const Question = mongoose.model('Question', questionSchema);
export default Question;
