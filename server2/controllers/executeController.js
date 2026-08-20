import mongoose from 'mongoose';
import { Question } from '../models/Question.js';
import { executeCode } from '../services/executionService.js';

const ALLOWED_LANGUAGES = ['java', 'python', 'javascript', 'js', 'py'];
const MAX_CODE_LENGTH = 50000;

export const executeCodeController = async (req, res) => {
  const { questionId, language, code } = req.body;

  if (!questionId || typeof questionId !== 'string' || !questionId.trim()) {
    return res.status(400).json({
      success: false,
      status: 'SERVER_ERROR',
      message: 'questionId is required and must be a non-empty string.',
    });
  }

  if (!language || typeof language !== 'string') {
    return res.status(400).json({
      success: false,
      status: 'SERVER_ERROR',
      message: 'language is required.',
    });
  }

  const cleanLang = language.trim().toLowerCase();
  if (!ALLOWED_LANGUAGES.includes(cleanLang)) {
    return res.status(400).json({
      success: false,
      status: 'SERVER_ERROR',
      message: `Unsupported language "${language}". Supported languages: ${ALLOWED_LANGUAGES.join(', ')}`,
    });
  }

  if (!code || typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({
      success: false,
      status: 'SERVER_ERROR',
      message: 'Source code is required.',
    });
  }

  if (code.length > MAX_CODE_LENGTH) {
    return res.status(400).json({
      success: false,
      status: 'SERVER_ERROR',
      message: `Source code exceeds maximum size limit of ${MAX_CODE_LENGTH} characters.`,
    });
  }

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
      status: 'SERVER_ERROR',
      message: `Question not found with ID/slug "${questionId}".`,
    });
  }

  const startTime = Date.now();

  let pistonResult;
  try {
    pistonResult = await executeCode({
      language: cleanLang,
      code,
      testCases: question.testCases || [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'SERVER_ERROR',
      message: `Execution service error: ${err.message}`,
      passedAll: false,
    });
  }

  const executionTimeMs = Date.now() - startTime;

  if (pistonResult.isTimeout) {
    return res.status(200).json({
      success: true,
      status: 'TIMEOUT',
      message: 'Execution timed out. Code took longer than 7 seconds to finish.',
      passedAll: false,
      language: cleanLang,
      executionTimeMs: 7000,
      testResults: [],
      error: 'Time Limit Exceeded (Timeout)',
    });
  }

  if (pistonResult.compile && pistonResult.compile.code !== 0) {
    const compileErr = (pistonResult.compile.stderr || pistonResult.compile.output || 'Compilation failed').trim();
    return res.status(200).json({
      success: true,
      status: 'COMPILATION_ERROR',
      message: 'Compilation Failed',
      passedAll: false,
      language: cleanLang,
      executionTimeMs,
      testResults: [],
      error: compileErr,
    });
  }

  const runData = pistonResult.run || {};
  const rawStderr = (runData.stderr || '').trim();
  const rawStdout = (runData.stdout || '').trim();

  if (runData.code !== 0 && rawStderr) {
    return res.status(200).json({
      success: true,
      status: 'RUNTIME_ERROR',
      message: 'Runtime Error',
      passedAll: false,
      language: cleanLang,
      executionTimeMs,
      testResults: [],
      error: rawStderr,
    });
  }

  const stdoutLines = rawStdout.split('\n').filter((line) => line.includes('___TC_OUTPUT___:'));
  const officialTestCases = question.testCases || [];

  const testResults = officialTestCases.map((tc, idx) => {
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

        const expectedLower = expectedClean.toLowerCase();
        const actualLower = actualClean.toLowerCase();

        passed = actualClean === expectedClean || actualLower === expectedLower;
      }
    } else {
      actualOutput = rawStderr ? `Runtime Error: ${rawStderr}` : rawStdout ? rawStdout : 'No Output Produced';
      passed = false;
    }

    return {
      testCaseIndex: idx + 1,
      input: tc.input,
      expected: tc.expectedOutput,
      actual: actualOutput,
      passed,
    };
  });

  const passedAll = testResults.length > 0 ? testResults.every((t) => t.passed) : !rawStderr;
  const status = passedAll ? 'ACCEPTED' : 'WRONG_ANSWER';
  const message = passedAll ? 'All test cases passed!' : 'One or more test cases failed.';

  return res.json({
    success: true,
    status,
    message,
    passedAll,
    language: cleanLang,
    executionTimeMs,
    testResults,
    error: rawStderr || null,
  });
};
