import express from 'express';
import {
  uploadDocument,
  getMyDocuments,
  getDocumentById,
  deleteDocument,
  getAllDocuments,
  getApprovedDocuments,
  getDocumentStats,
  forwardDocument
} from '../controllers/document.controller.js';
import { protect, admin, staffOnly, manager } from '../middleware/auth.middleware.js';
import upload from '../config/multer.js';

const router = express.Router();


router.route('/').get(protect, getMyDocuments);
router.route('/upload').post(protect, staffOnly, upload.single('documentFile'), uploadDocument);
router.route('/all').get(protect, admin, getAllDocuments);
router.route('/approved').get(protect, manager, getApprovedDocuments);
router.route('/stats').get(protect, manager, getDocumentStats);



router.route('/:id').get(protect, getDocumentById).delete(protect, deleteDocument);
router.route('/:id/forward').post(protect, manager, forwardDocument);


const requestApproval = (req, res) => res.status(400).json({ message: "This route is deprecated." });
router.route('/:id/request-approval').post(protect, requestApproval);

export default router;