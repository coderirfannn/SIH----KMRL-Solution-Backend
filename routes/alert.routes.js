import express from 'express';
import { getMyAlerts ,getAssignedToMe} from '../controllers/alert.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.route('/').get(protect, getMyAlerts);
router.route('/assigned').get(protect, getAssignedToMe);

export default router;