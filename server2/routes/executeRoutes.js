import express from 'express';
import { executeCodeController } from '../controllers/executeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', executeCodeController);

export default router;
