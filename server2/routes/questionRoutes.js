import express from 'express';
import { getQuestions, getQuestionByIdOrSlug, getQuestionsByLanguage } from '../controllers/questionController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, getQuestions);
router.get('/language/:language', optionalAuth, getQuestionsByLanguage);
router.get('/:id', optionalAuth, getQuestionByIdOrSlug);

export default router;
