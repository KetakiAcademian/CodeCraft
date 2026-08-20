import express from 'express';
import { getUserProgress } from '../controllers/submissionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/progress', protect, getUserProgress);

export default router;
