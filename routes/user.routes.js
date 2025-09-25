import express from 'express';
import { getManagers, getStaff } from '../controllers/user.controller.js';
import { manager, protect } from '../middleware/auth.middleware.js';
import { getMyProfile, getMyHistory } from '../controllers/user.controller.js'; 

import {  createUser } from '../controllers/user.controller.js'; 
import {  admin } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/managers').get(protect, getManagers);
router.route('/staff').get(protect, manager, getStaff);
router.route('/create').post(protect, admin, createUser);

router.route('/profile').get(protect, getMyProfile);
router.route('/history').get(protect, getMyHistory);

export default router;