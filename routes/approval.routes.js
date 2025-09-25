import express from 'express';
import { getMyApprovals, decideOnApproval,forwardApproval } from '../controllers/approval.controller.js';
import { protect, manager } from '../middleware/auth.middleware.js';
import { getManagerStats } from '../controllers/approval.controller.js';


const router = express.Router();


router.route('/').get(protect, manager, getMyApprovals);

router.route('/:id/decision').put(protect, manager, decideOnApproval);

router.route('/:id/forward').put(protect, manager, forwardApproval);

router.route('/stats').get(protect, manager, getManagerStats);

export default router;