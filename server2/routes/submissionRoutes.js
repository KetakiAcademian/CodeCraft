import express from 'express';
import { createSubmission, getUserSubmissions } from '../controllers/submissionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createSubmission);
router.get('/', getUserSubmissions);

export default router;
