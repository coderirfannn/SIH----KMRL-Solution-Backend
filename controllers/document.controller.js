import Document from '../models/document.model.js';
import Approval from '../models/approval.model.js';

import Alert from '../models/alert.model.js';
import User from '../models/user.model.js';

import axios from 'axios';
import fs from 'fs';



export const uploadDocument = async (req, res) => {
  try {
  
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }


    const staffUser = req.user;
    const departmentManager = await User.findOne({ 
        department: staffUser.department, 
        role: 'Manager' 
    });

    if (!departmentManager) {
        return res.status(400).json({ message: `No manager could be found for the ${staffUser.department} department.` });
    }
 

    const newDocument = await Document.create({
      originalName: req.file.originalname,
      storageUrl: req.file.path,
      fileType: req.file.mimetype,
      uploadedBy: req.user._id,
      approvalStatus: 'Pending',
      status: 'Processing',
    });

   
    await Approval.create({
        document: newDocument._id,
        requester: req.user._id,
        approver: departmentManager._id, 
    });

    
    axios.post('http://localhost:8000/process', {
      filePath: newDocument.storageUrl
    })
    .then(async (response) => {
      const { summary, classification } = response.data;
      const updatedDocument = await Document.findByIdAndUpdate(newDocument._id, {
        summary: summary,
        classification: classification,
        status: 'Completed',
      }, { new: true });
      
      await Alert.create({
          user: updatedDocument.uploadedBy,
          message: `Your document "${updatedDocument.originalName}" has been successfully processed.`,
          link: `/document/${updatedDocument._id}`,
          type: 'StatusUpdate',
      });

      console.log(`AI processing complete for document ${newDocument._id}.`);
    })
    .catch(async (error) => {
      console.error(`AI processing failed for document ${newDocument._id}:`, error.message);
      await Document.findByIdAndUpdate(newDocument._id, { status: 'Error' });
    });

    
    res.status(201).json({
      message: 'File uploaded and automatically sent for approval.',
      document: newDocument,
    });
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};


export const getMyDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};

export const getDocumentById = async (req, res) => {
  console.log('\n--- NEW REQUEST TO GET DOCUMENT BY ID ---');
  try {
    const documentId = req.params.id;
    const userId = req.user._id;

    console.log(`[1] Document ID from URL: ${documentId}`);
    console.log(`[2] User ID making request: ${userId}`);
    console.log(`[3] User Role: ${req.user.role}`);

    const document = await Document.findById(documentId);
    if (!document) {
      console.log('[DEBUG] RESULT: Document not found in database.');
      return res.status(404).json({ message: 'Document not found' });
    }
    console.log(`[4] Document found. Its owner's ID is: ${document.uploadedBy}`);

  
    const isOwner = document.uploadedBy.toString() === userId.toString();
    const isManagerOrAdmin = req.user.role === 'Manager' || req.user.role === 'Admin';

    console.log('[5] Checking for assignment in Alerts collection...');
    const isAssigned = await Alert.findOne({
        document: documentId,
        user: userId,
        type: 'Assignment'
    });

    console.log(`--- PERMISSION CHECK RESULTS ---`);
    console.log(`- Is Owner? : ${isOwner}`);
    console.log(`- Is Manager/Admin? : ${isManagerOrAdmin}`);
    console.log(`- Is Assigned? : ${isAssigned ? 'Yes, an assignment alert was found.' : 'No, an assignment alert was NOT found.'}`);
    
    if (!isOwner && !isManagerOrAdmin && !isAssigned) {
      console.log('--- FINAL DECISION: ACCESS DENIED ---');
      return res.status(401).json({ message: 'Not authorized to view this document' });
    }

    console.log('--- FINAL DECISION: ACCESS GRANTED ---');
    res.status(200).json(document);
  } catch (error) {
    console.error("--- CRITICAL ERROR ---", error);
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};


//   try {
//     const document = await Document.findById(req.params.id);
//     if (!document) {
//       return res.status(404).json({ message: 'Document not found' });
//     }

//     // --- FINAL SECURITY CHECK ---
//     const isOwner = document.uploadedBy.toString() === req.user._id.toString();
//     const isManagerOrAdmin = req.user.role === 'Manager' || req.user.role === 'Admin';

//     // Check if the document has been assigned to the current user
//     const isAssigned = await Alert.findOne({
//         document: document._id,
//         user: req.user._id,
//         type: 'Assignment'
//     });

//     // If the user is NOT the owner, AND they are NOT a manager/admin, AND they are NOT assigned the document, then deny access.
//     if (!isOwner && !isManagerOrAdmin && !isAssigned) {
//       return res.status(401).json({ message: 'Not authorized to view this document' });
//     }

//     res.status(200).json(document);
//   } catch (error) {
//     res.status(500).json({ message: `Server Error: ${error.message}` });
//   }
// };
// --- DELETE DOCUMENT ---
export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    if (document.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this document' });
    }
    fs.unlink(document.storageUrl, (err) => {
      if (err) console.error(`Failed to delete file from disk: ${document.storageUrl}`, err);
    });
    await Document.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Document removed successfully' });
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};


export const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find({}).sort({ createdAt: -1 });
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};

export const getApprovedDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ approvalStatus: 'Approved' })
      .sort({ updatedAt: -1 })
      .populate('uploadedBy', 'name email');
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
};


export const requestApproval = async (req, res) => {

  res.status(400).json({ message: "This route is deprecated in the new workflow." });
};


export const forwardDocument = async (req, res) => {
    console.log('\n--- DEBUGGING FORWARD DOCUMENT ---');
    try {
        const { staffId } = req.body;
        const documentId = req.params.id;

        console.log(`[1] Forwarding Document ID: ${documentId} to Staff ID: ${staffId}`);
        console.log(`[2] Action performed by Manager ID: ${req.user._id}`);

       
        const document = await Document.findById(documentId).populate('uploadedBy', 'name');
        
        if (!document) {
            console.log('[DEBUG] RESULT: Document not found.');
            return res.status(404).json({ message: 'Document not found' });
        }
        if (document.approvalStatus !== 'Approved') {
            console.log(`[DEBUG] RESULT: Document status is '${document.approvalStatus}', not 'Approved'.`);
            return res.status(400).json({ message: 'Document is not approved.' });
        }
        console.log(`[3] Document found. Original owner: ${document.uploadedBy.name}`);

        await Alert.create({
            user: staffId,
            message: `Manager ${req.user.name} has assigned a document to you: "${document.originalName}"`,
            link: `/document/${documentId}`,
            type: 'Assignment',
            document: documentId,
        });
        console.log(`[4] Created 'Assignment' alert for new staff member.`);

        await Alert.create({
            user: document.uploadedBy._id,
            message: `Your document "${document.originalName}" was forwarded by Manager ${req.user.name}.`,
            link: `/document/${documentId}`,
            type: 'StatusUpdate',
            document: documentId,
        });
        console.log(`[5] Created 'StatusUpdate' alert for original owner.`);

        console.log('--- FINAL DECISION: FORWARD SUCCESSFUL ---');
        res.status(200).json({ message: 'Document forwarded successfully.' });

    } catch (error) {
        console.error("--- CRITICAL ERROR IN FORWARD ---", error);
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};



export const getDocumentStats = async (req, res) => {
    try {
        const stats = await Document.aggregate([
      
            {
                $match: { 
                    classification: { $exists: true, $ne: 'Unclassified', $ne: null } 
                }
            },
            
            {
                $group: {
                    _id: '$classification',
                    count: { $sum: 1 }
                }
            },
          
            {
                $sort: { count: -1 }
            },
     
            {
                $project: {
                    _id: 0,
                    category: '$_id',
                    count: 1
                }
            }
        ]);
        res.status(200).json(stats);
    } catch (error) {
        console.error("Error in getDocumentStats:", error);
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};