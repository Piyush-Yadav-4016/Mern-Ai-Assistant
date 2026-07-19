import { Router } from 'express';
import { summarizeDocument } from '../controllers/summarizeController.js';

const router = Router();
router.post('/', summarizeDocument);

export default router;
