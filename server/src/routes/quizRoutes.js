import { Router } from 'express';
import { createQuiz } from '../controllers/quizController.js';

const router = Router();
router.post('/', createQuiz);

export default router;
