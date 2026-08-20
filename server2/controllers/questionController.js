import mongoose from 'mongoose';
import { Question } from '../models/Question.js';

/**
 * @desc    Get filtered, searched, and paginated coding questions
 * @route   GET /api/questions
 * @access  Public / Optional Auth
 * 
 * Logic Flow:
 * 1. Reads query parameters: topic, difficulty, status, language, search, page, limit, sort.
 * 2. Builds MongoDB dynamic filter query (topic regex, difficulty exact, language exact, keyword search $or).
 * 3. Builds user solvedQuestions Set to dynamically attach `isSolved: true/false` flag to each returned question.
 * 4. Applies pagination skipping and executes database query in parallel with total count.
 * 5. Returns formatted questions array with pagination metadata.
 */
export const getQuestions = async (req, res) => {
  const { topic, difficulty, status, language, search, page = 1, limit = 50, sort } = req.query;

  // Base filter: Only expose published questions to users
  const query = { status: 'published' };

  // Step 1: Topic / Category filter (case-insensitive exact match)
  if (topic && topic.toLowerCase() !== 'all') {
    query.topic = new RegExp(`^${topic.trim()}$`, 'i');
  }

  // Step 2: Difficulty filter ('easy', 'medium', 'hard')
  if (difficulty && difficulty.toLowerCase() !== 'all') {
    query.difficulty = difficulty.toLowerCase().trim();
  }

  // Step 3: Language filter ('java', 'python', 'javascript')
  if (language && language.toLowerCase() !== 'all') {
    query.language = language.toLowerCase().trim();
  }

  // Step 4: Full-text search across title, description, topic, and tags
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { topic: searchRegex },
      { tags: searchRegex },
    ];
  }

  // Build Set of solved question ObjectIds for current user (if logged in)
  const solvedSet = req.user?.solvedQuestions
    ? new Set(req.user.solvedQuestions.map((id) => id.toString()))
    : new Set();

  // Step 5: Filter by solved/unsolved status if requested
  if (status && status.toLowerCase() !== 'all' && req.user) {
    const solvedIds = Array.from(solvedSet);
    if (status.toLowerCase() === 'solved') {
      query._id = { $in: solvedIds };
    } else if (status.toLowerCase() === 'unsolved') {
      query._id = { $nin: solvedIds };
    }
  }

  // Step 6: Sorting logic
  let sortOptions = {};
  if (sort === 'title-asc') sortOptions = { title: 1 };
  else if (sort === 'difficulty-asc') sortOptions = { difficulty: 1 };
  else if (sort === 'difficulty-desc') sortOptions = { difficulty: -1 };
  else sortOptions = { createdAt: -1 };

  // Step 7: Pagination calculation
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 50);
  const skip = (pageNum - 1) * limitNum;

  // Step 8: Execute queries in parallel for performance
  const [totalQuestions, questions] = await Promise.all([
    Question.countDocuments(query),
    Question.find(query)
      .select('title slug topic language difficulty status tags createdAt')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean(),
  ]);

  // Attach isSolved boolean flag to each question item
  const formattedQuestions = questions.map((q) => ({
    ...q,
    isSolved: solvedSet.has(q._id.toString()),
  }));

  return res.json({
    success: true,
    count: formattedQuestions.length,
    totalQuestions,
    totalPages: Math.ceil(totalQuestions / limitNum) || 1,
    currentPage: pageNum,
    questions: formattedQuestions,
  });
};

/**
 * @desc    Get single detailed coding question by ObjectId, slug, or language fallback
 * @route   GET /api/questions/:id
 * @access  Public / Optional Auth
 * 
 * Logic Flow:
 * 1. Checks if parameter matches language keyword ('java', 'python', 'js').
 * 2. Checks if parameter is a valid MongoDB ObjectId.
 * 3. Checks if parameter matches question slug or title.
 * 4. Applies fuzzy multi-word regex search as fallback.
 * 5. Returns full question details including starter code, solution, examples, and test cases.
 */
export const getQuestionByIdOrSlug = async (req, res) => {
  const { id } = req.params;
  const cleanId = (id || '').toLowerCase().trim();

  let question;

  // Strategy 1: Language fallback fetch
  const validLanguages = ['java', 'python', 'javascript', 'js'];
  if (validLanguages.includes(cleanId)) {
    const targetLang = cleanId === 'js' ? 'javascript' : cleanId;
    question = await Question.findOne({ language: targetLang, status: 'published' });
  }

  // Strategy 2: Direct MongoDB ObjectId lookup
  if (!question && mongoose.Types.ObjectId.isValid(cleanId)) {
    question = await Question.findById(cleanId);
  }

  // Strategy 3: Exact Slug or Title lookup
  if (!question) {
    question = await Question.findOne({
      $or: [
        { slug: cleanId },
        { title: new RegExp(`^${cleanId.replace(/-/g, ' ')}$`, 'i') },
      ],
    });
  }

  // Strategy 4: Fuzzy multi-word regex lookup
  if (!question) {
    const words = cleanId.replace(/-/g, ' ').split(' ').filter(Boolean);
    const regexPattern = words.join('.*');
    question = await Question.findOne({
      $or: [
        { slug: new RegExp(regexPattern, 'i') },
        { title: new RegExp(regexPattern, 'i') },
      ],
    });
  }

  // Strategy 5: Ultimate fallback to first published question
  if (!question) {
    question = await Question.findOne({ status: 'published' });
  }

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'No coding questions available in database.',
    });
  }

  // Attach isSolved status if user is authenticated
  const solvedSet = req.user?.solvedQuestions
    ? new Set(req.user.solvedQuestions.map((id) => id.toString()))
    : new Set();

  const qObj = question.toObject();
  qObj.isSolved = solvedSet.has(qObj._id.toString());

  return res.json({
    success: true,
    question: qObj,
  });
};

/**
 * @desc    Get list of questions filtered by programming language
 * @route   GET /api/questions/language/:language
 * @access  Public
 */
export const getQuestionsByLanguage = async (req, res) => {
  const { language } = req.params;
  const langClean = language.toLowerCase().trim();

  const solvedSet = req.user?.solvedQuestions
    ? new Set(req.user.solvedQuestions.map((id) => id.toString()))
    : new Set();

  // Query database for language match
  const questions = await Question.find({
    $or: [{ language: langClean }, { language: 'all' }],
    status: 'published',
  })
    .select('title slug topic language difficulty status tags createdAt')
    .lean();

  const formattedQuestions = questions.map((q) => ({
    ...q,
    isSolved: solvedSet.has(q._id.toString()),
  }));

  return res.json({
    success: true,
    language: langClean,
    count: formattedQuestions.length,
    questions: formattedQuestions,
  });
};
