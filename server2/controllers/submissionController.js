import mongoose from 'mongoose';
import { Submission } from '../models/Submission.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';
import { executeCode } from '../services/executionService.js';

/**
 * @desc    Submit code solution for evaluation & save submission in MongoDB
 * @route   POST /api/submissions
 * @access  Private
 * 
 * Logic Flow:
 * 1. Validates inputs: questionId, language, and code.
 * 2. Fetches target Question document from MongoDB (by _id or slug).
 * 3. Triggers `executeCode(...)` service to evaluate student solution against test cases.
 * 4. Determines submission verdict status ('Passed', 'Failed', 'TIMEOUT', 'COMPILATION_ERROR', 'RUNTIME_ERROR').
 * 5. Saves new Submission document in MongoDB.
 * 6. If passedAll is true, adds question ID to User `solvedQuestions` array via `$addToSet`.
 */
export const createSubmission = async (req, res) => {
  const { questionId, language, code } = req.body;
  const userId = req.user._id;

  // Step 1: Validate payload fields
  if (!questionId || !language || !code) {
    return res.status(400).json({
      success: false,
      message: 'questionId, language, and code are required.',
    });
  }

  // Step 2: Look up target Question document
  let question;
  if (mongoose.Types.ObjectId.isValid(questionId)) {
    question = await Question.findById(questionId);
  }
  if (!question) {
    question = await Question.findOne({ slug: questionId.toLowerCase() });
  }

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found.',
    });
  }

  // Step 3: Run execution harness against official test cases
  const startTime = Date.now();
  let executionResult;
  try {
    executionResult = await executeCode({
      language,
      code,
      testCases: question.testCases || [],
    });
  } catch (err) {
    executionResult = { isPistonError: true, details: err.message };
  }
  const runtime = Date.now() - startTime;

  // Step 4: Parse output status and evaluate test cases
  let submissionStatus = 'Failed';
  let passedAll = false;
  let testResults = [];

  if (executionResult.isTimeout) {
    submissionStatus = 'TIMEOUT';
  } else if (executionResult.compile && executionResult.compile.code !== 0) {
    submissionStatus = 'COMPILATION_ERROR';
  } else {
    const runData = executionResult.run || {};
    const rawStderr = (runData.stderr || '').trim();
    const rawStdout = (runData.stdout || '').trim();

    if (runData.code !== 0 && rawStderr) {
      submissionStatus = 'RUNTIME_ERROR';
    } else {
      const stdoutLines = rawStdout.split('\n').filter((line) => line.includes('___TC_OUTPUT___:'));
      const officialTestCases = question.testCases || [];

      testResults = officialTestCases.map((tc, idx) => {
        let actualOutput = '';
        let passed = false;

        if (stdoutLines[idx]) {
          const outputVal = stdoutLines[idx].replace('___TC_OUTPUT___:', '').trim();
          if (outputVal.startsWith('ERROR:')) {
            actualOutput = outputVal;
            passed = false;
          } else {
            actualOutput = outputVal;
            const expectedClean = tc.expectedOutput.trim().replace(/\s+/g, '').replace(/'/g, '"');
            const actualClean = actualOutput.trim().replace(/\s+/g, '').replace(/'/g, '"');
            passed = actualClean.toLowerCase() === expectedClean.toLowerCase();
          }
        } else {
          actualOutput = rawStderr ? `Runtime Error: ${rawStderr}` : 'No Output Produced';
          passed = false;
        }

        return { testCaseIndex: idx + 1, input: tc.input, expected: tc.expectedOutput, actual: actualOutput, passed };
      });

      passedAll = testResults.length > 0 ? testResults.every((t) => t.passed) : !rawStderr;
      submissionStatus = passedAll ? 'Passed' : 'Failed';
    }
  }

  // Step 5: Save submission record into MongoDB
  const submission = await Submission.create({
    userId,
    questionId: question._id,
    language: language.toLowerCase(),
    code,
    status: submissionStatus,
    runtime,
  });

  // Step 6: If solution passed, add question to user's solvedQuestions array in MongoDB
  if (passedAll) {
    await User.findByIdAndUpdate(userId, {
      $addToSet: { solvedQuestions: question._id },
    });
  }

  return res.status(201).json({
    success: true,
    submission: {
      _id: submission._id,
      questionId: question._id,
      language: submission.language,
      status: submission.status,
      runtime: submission.runtime,
      submittedAt: submission.submittedAt,
      passedAll,
      testResults,
    },
  });
};

/**
 * @desc    Get user's historical code submissions log
 * @route   GET /api/submissions
 * @access  Private
 */
export const getUserSubmissions = async (req, res) => {
  const userId = req.user._id;
  const rawSubmissions = await Submission.find({ userId })
    .populate('questionId', 'title slug difficulty topic')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const submissions = rawSubmissions.filter((s) => s.questionId != null);

  return res.json({
    success: true,
    count: submissions.length,
    submissions,
  });
};

/**
 * @desc    Get real-time user progress analytics, accuracy, difficulty breakdown & daily streaks
 * @route   GET /api/user/progress
 * @access  Private
 * 
 * Aggregates:
 * - totalSolved (total unique questions mastered)
 * - difficultyBreakdown (easy, medium, hard count)
 * - solvedByLanguage (java, python, javascript count)
 * - accuracy (accepted submissions / total submissions %)
 * - currentStreak & longestStreak (consecutive active dates calculation)
 */
export const getUserProgress = async (req, res) => {
  const userId = req.user._id;

  // Execute database queries in parallel for high performance
  const [
    user,
    rawSubmissions,
    totalQuestionsInDb,
    totalEasyInDb,
    totalMediumInDb,
    totalHardInDb,
    totalJavaInDb,
    totalPythonInDb,
    totalJSInDb,
  ] = await Promise.all([
    User.findById(userId).populate('solvedQuestions', 'title slug difficulty topic').lean(),
    Submission.find({ userId }).populate('questionId', 'title slug difficulty topic').sort({ createdAt: -1 }).lean(),
    Question.countDocuments({ status: 'published' }),
    Question.countDocuments({ status: 'published', difficulty: 'easy' }),
    Question.countDocuments({ status: 'published', difficulty: 'medium' }),
    Question.countDocuments({ status: 'published', difficulty: 'hard' }),
    Question.countDocuments({ status: 'published', language: 'java' }),
    Question.countDocuments({ status: 'published', language: { $in: ['python', 'py'] } }),
    Question.countDocuments({ status: 'published', language: { $in: ['javascript', 'js'] } }),
  ]);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const submissions = (rawSubmissions || []).filter((s) => s.questionId != null);

  // 1. Solved questions count & breakdown by difficulty
  const solvedQuestions = (user.solvedQuestions || []).filter(Boolean);
  const solvedCount = solvedQuestions.length;

  const solvedEasy = solvedQuestions.filter((q) => q.difficulty === 'easy').length;
  const solvedMedium = solvedQuestions.filter((q) => q.difficulty === 'medium').length;
  const solvedHard = solvedQuestions.filter((q) => q.difficulty === 'hard').length;

  // 2. User Submissions & Accuracy calculation
  const totalSubmissions = submissions.length;
  const acceptedSubmissions = submissions.filter((s) => s.status === 'Passed' || s.status === 'ACCEPTED').length;
  const accuracy = totalSubmissions > 0 ? Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0;

  // 3. Unique attempted questions
  const attemptedQuestionIds = new Set(submissions.map((s) => s.questionId?._id?.toString() || s.questionId?.toString()).filter(Boolean));
  const totalAttempted = attemptedQuestionIds.size;

  // 4. Language Breakdown
  const passedSubmissions = submissions.filter((s) => s.status === 'Passed' || s.status === 'ACCEPTED');
  
  const solvedJava = new Set(passedSubmissions.filter((s) => s.language === 'java').map((s) => s.questionId?._id?.toString() || s.questionId?.toString())).size;
  const solvedPython = new Set(passedSubmissions.filter((s) => s.language === 'python' || s.language === 'py').map((s) => s.questionId?._id?.toString() || s.questionId?.toString())).size;
  const solvedJS = new Set(passedSubmissions.filter((s) => s.language === 'javascript' || s.language === 'js').map((s) => s.questionId?._id?.toString() || s.questionId?.toString())).size;

  // 5. Daily Streak Calculation (Consecutive calendar activity dates)
  const activeDatesSet = new Set(
    submissions.map((s) => new Date(s.createdAt || s.submittedAt).toISOString().split('T')[0])
  );
  const activeDates = Array.from(activeDatesSet).sort();

  let currentStreak = 0;
  let longestStreak = 0;

  if (activeDates.length > 0) {
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Calculate current active streak
    if (activeDatesSet.has(todayStr) || activeDatesSet.has(yesterdayStr)) {
      let checkDate = activeDatesSet.has(todayStr) ? new Date() : yesterday;
      while (true) {
        const dateStr = checkDate.toISOString().split('T')[0];
        if (activeDatesSet.has(dateStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Calculate all-time longest streak
    let tempStreak = 0;
    for (let i = 0; i < activeDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevDate = new Date(activeDates[i - 1]);
        const currDate = new Date(activeDates[i]);
        const diffTime = Math.abs(currDate - prevDate);
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          tempStreak++;
        } else if (diffDays > 1) {
          tempStreak = 1;
        }
      }
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    }
  }

  // 6. Recent Submissions (Latest 5)
  const recentSubmissions = submissions.slice(0, 5);

  return res.json({
    success: true,
    progress: {
      totalSolved: solvedCount,
      solvedCount,
      totalQuestionsInDb,
      totalQuestionsCount: totalQuestionsInDb,
      totalAttempted,
      totalSubmissions,
      acceptedSubmissions,
      accuracy,
      acceptanceRate: accuracy,
      currentStreak,
      longestStreak,
      activeDates,
      solvedQuestions,
      totalByDifficulty: {
        easy: totalEasyInDb,
        medium: totalMediumInDb,
        hard: totalHardInDb,
      },
      difficultyBreakdown: {
        easy: solvedEasy,
        medium: solvedMedium,
        hard: solvedHard,
      },
      totalByLanguage: {
        java: totalJavaInDb,
        python: totalPythonInDb,
        javascript: totalJSInDb,
      },
      solvedByLanguage: {
        java: solvedJava,
        python: solvedPython,
        javascript: solvedJS,
      },
      recentSubmissions,
    },
  });
};
