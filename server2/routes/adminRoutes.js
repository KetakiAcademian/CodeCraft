import express from 'express';
import { adminLogin } from '../controllers/authController.js';
import {
  getDashboardStats,
  getUsers,
  updateUserRole,
  toggleBlockUser,
  getQuestionsAdmin,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getSubmissionsAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public Admin Login Route
router.post('/login', adminLogin);

// Protected Admin Routes (Requires Auth + Admin Role)
router.use(protect);
router.use(requireAdmin);

router.get('/dashboard', getDashboardStats);

// User Management
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/block', toggleBlockUser);

// Question Management
router.get('/questions', getQuestionsAdmin);
router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

// Submission Monitoring
router.get('/submissions', getSubmissionsAdmin);

export default router;
