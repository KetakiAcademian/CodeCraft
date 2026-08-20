import { User } from '../models/User.js';
import { Question } from '../models/Question.js';
import { Submission } from '../models/Submission.js';

/**
 * @desc    Get Admin Dashboard Analytics
 * @route   GET /api/admin/dashboard
 * @access  Private / Admin Only
 */
export const getDashboardStats = async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalQuestions = await Question.countDocuments();
  const publishedQuestions = await Question.countDocuments({ status: 'published' });
  const draftQuestions = await Question.countDocuments({ status: 'draft' });

  const totalSubmissions = await Submission.countDocuments();
  const acceptedSubmissions = await Submission.countDocuments({
    status: { $in: ['Passed', 'ACCEPTED'] },
  });
  const failedSubmissions = totalSubmissions - acceptedSubmissions;

  // Aggregate questions by difficulty
  const difficultyCounts = await Question.aggregate([
    { $group: { _id: '$difficulty', count: { $sum: 1 } } },
  ]);
  const questionsByDifficulty = { easy: 0, medium: 0, hard: 0 };
  difficultyCounts.forEach((item) => {
    if (item._id) questionsByDifficulty[item._id.toLowerCase()] = item.count;
  });

  // Aggregate questions by topic
  const topicCounts = await Question.aggregate([
    { $group: { _id: '$topic', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // Recent 5 users
  const recentUsers = await User.find()
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .limit(5);

  return res.json({
    success: true,
    stats: {
      totalUsers,
      totalQuestions,
      publishedQuestions,
      draftQuestions,
      totalSubmissions,
      acceptedSubmissions,
      failedSubmissions,
      questionsByDifficulty,
      questionsByTopic: topicCounts.map((t) => ({ topic: t._id || 'Unassigned', count: t.count })),
      recentUsers,
    },
  });
};

/**
 * @desc    Get users list with search & pagination
 * @route   GET /api/admin/users
 * @access  Private / Admin Only
 */
export const getUsers = async (req, res) => {
  const { search, role, page = 1, limit = 20 } = req.query;

  const query = {};
  if (role && role !== 'all') {
    query.role = role.toLowerCase();
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 20);
  const skip = (pageNum - 1) * limitNum;

  const totalUsers = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  // Augment users with submission stats
  const formattedUsers = await Promise.all(
    users.map(async (u) => {
      const uObj = u.toObject();
      uObj.submissionCount = await Submission.countDocuments({ userId: u._id });
      uObj.solvedCount = u.solvedQuestions ? u.solvedQuestions.length : 0;
      return uObj;
    })
  );

  return res.json({
    success: true,
    count: formattedUsers.length,
    totalUsers,
    totalPages: Math.ceil(totalUsers / limitNum) || 1,
    currentPage: pageNum,
    users: formattedUsers,
  });
};

/**
 * @desc    Update user role (user -> admin or admin -> user)
 * @route   PUT /api/admin/users/:id/role
 * @access  Private / Admin Only
 */
export const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role. Role must be "user" or "admin".',
    });
  }

  // Prevent self demotion without confirmation check
  if (req.user._id.toString() === id && role !== 'admin') {
    return res.status(400).json({
      success: false,
      message: 'You cannot revoke your own administrator role.',
    });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
    });
  }

  user.role = role;
  await user.save();

  return res.json({
    success: true,
    message: `User ${user.email} role updated to ${role}.`,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

/**
 * @desc    Toggle block/unblock status of a user
 * @route   PUT /api/admin/users/:id/block
 * @access  Private / Admin Only
 */
export const toggleBlockUser = async (req, res) => {
  const { id } = req.params;

  if (req.user._id.toString() === id) {
    return res.status(400).json({
      success: false,
      message: 'You cannot block your own admin account.',
    });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
    });
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  return res.json({
    success: true,
    message: `User ${user.email} is now ${user.isBlocked ? 'blocked' : 'unblocked'}.`,
    user: {
      _id: user._id,
      email: user.email,
      isBlocked: user.isBlocked,
    },
  });
};

/**
 * @desc    Get questions for Admin management (includes draft questions)
 * @route   GET /api/admin/questions
 * @access  Private / Admin Only
 */
export const getQuestionsAdmin = async (req, res) => {
  const { topic, difficulty, status, search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (topic && topic.toLowerCase() !== 'all') {
    query.topic = new RegExp(`^${topic.trim()}$`, 'i');
  }
  if (difficulty && difficulty.toLowerCase() !== 'all') {
    query.difficulty = difficulty.toLowerCase().trim();
  }
  if (status && status.toLowerCase() !== 'all') {
    query.status = status.toLowerCase().trim();
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: searchRegex }, { description: searchRegex }, { topic: searchRegex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 20);
  const skip = (pageNum - 1) * limitNum;

  const totalQuestions = await Question.countDocuments(query);
  const questions = await Question.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  return res.json({
    success: true,
    count: questions.length,
    totalQuestions,
    totalPages: Math.ceil(totalQuestions / limitNum) || 1,
    currentPage: pageNum,
    questions,
  });
};

/**
 * @desc    Create a new question
 * @route   POST /api/admin/questions
 * @access  Private / Admin Only
 */
export const createQuestion = async (req, res) => {
  const {
    title,
    topic,
    difficulty,
    language = 'javascript',
    description,
    constraints,
    examples,
    starterCode,
    solution,
    testCases,
    status = 'published',
    tags,
  } = req.body;

  if (!title || !topic || !difficulty || !description || !starterCode) {
    return res.status(400).json({
      success: false,
      message: 'title, topic, difficulty, description, and starterCode are required.',
    });
  }

  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const slugExists = await Question.findOne({ slug });
  const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;

  const newQuestion = await Question.create({
    title,
    slug: finalSlug,
    topic,
    difficulty: difficulty.toLowerCase(),
    language: language.toLowerCase(),
    description,
    constraints: constraints || [],
    examples: examples || [],
    starterCode,
    solution: solution || '// Solution available upon request',
    testCases: testCases || [],
    status,
    tags: tags || [topic],
  });

  return res.status(201).json({
    success: true,
    message: 'Question created successfully.',
    question: newQuestion,
  });
};

/**
 * @desc    Update an existing question
 * @route   PUT /api/admin/questions/:id
 * @access  Private / Admin Only
 */
export const updateQuestion = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const question = await Question.findById(id);
  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found.',
    });
  }

  if (updateData.title && updateData.title !== question.title) {
    updateData.slug = updateData.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  const updatedQuestion = await Question.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  return res.json({
    success: true,
    message: 'Question updated successfully.',
    question: updatedQuestion,
  });
};

/**
 * @desc    Delete a question
 * @route   DELETE /api/admin/questions/:id
 * @access  Private / Admin Only
 */
export const deleteQuestion = async (req, res) => {
  const { id } = req.params;

  const question = await Question.findById(id);
  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found.',
    });
  }

  // 1. Cascade delete all submission records associated with this question
  await Submission.deleteMany({ questionId: question._id });

  // 2. Remove deleted question reference from all users' solvedQuestions array
  await User.updateMany(
    {},
    {
      $pull: { solvedQuestions: question._id }
    }
  );

  // 3. Delete the question document
  await question.deleteOne();

  return res.json({
    success: true,
    message: `Question "${question.title}" and its related submission logs and analytics data deleted successfully.`,
  });
};

/**
 * @desc    Get all user submissions with filtering & pagination
 * @route   GET /api/admin/submissions
 * @access  Private / Admin Only
 */
export const getSubmissionsAdmin = async (req, res) => {
  const { status, language, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }
  if (language && language !== 'all') {
    query.language = language.toLowerCase();
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 20);
  const skip = (pageNum - 1) * limitNum;

  const totalSubmissions = await Submission.countDocuments(query);
  const submissions = await Submission.find(query)
    .populate('userId', 'name email role')
    .populate('questionId', 'title slug topic difficulty')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  return res.json({
    success: true,
    count: submissions.length,
    totalSubmissions,
    totalPages: Math.ceil(totalSubmissions / limitNum) || 1,
    currentPage: pageNum,
    submissions,
  });
};
