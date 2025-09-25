import Approval from '../models/approval.model.js';
import Document from '../models/document.model.js';
import Alert from '../models/alert.model.js'


export const getManagerStats = async (req, res) => {
    try {
        const userId = req.user._id;

        
        const pendingCount = await Approval.countDocuments({
            approver: userId,
            status: 'Pending'
        });

     
        const approvedCount = await Approval.countDocuments({
            approver: userId,
            status: 'Approved'
        });

        res.status(200).json({
            pendingCount,
            approvedCount
        });

    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};
// --- GET MANAGER'S PENDING APPROVALS ---
export const getMyApprovals = async (req, res) => {
    try {
        const approvals = await Approval.find({
            approver: req.user._id, 
            status: 'Pending',      
        })
            .populate('document', 'originalName fileType') 
            .populate('requester', 'name email');       

        res.status(200).json(approvals);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

export const decideOnApproval = async (req, res) => {
    try {
        const { status, managerComments } = req.body; 

        
        const approval = await Approval.findById(req.params.id);
        if (!approval) {
            return res.status(404).json({ message: 'Approval request not found' });
        }

        if (approval.approver.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to decide on this request' });
        }

     
        approval.status = status;
        if (managerComments) {
            approval.managerComments = managerComments;
        }

        const updatedApproval = await approval.save();

        await Document.findByIdAndUpdate(approval.document, { approvalStatus: status });

    
        await Alert.create({
            user: updatedApproval.requester,
            message: `Your document has been ${updatedApproval.status.toLowerCase()} by a manager.`,
            link: `/document/${updatedApproval.document}`,
            document: updatedApproval.document,
            type: 'StatusUpdate', 
        });

    

        res.status(200).json(updatedApproval);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};




export const forwardApproval = async (req, res) => {
    try {
        const { newApproverId } = req.body;

        const approval = await Approval.findById(req.params.id);
        if (!approval) {
            return res.status(404).json({ message: 'Approval request not found' });
        }

        if (approval.approver.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to forward this request' });
        }

   
        if (approval.status !== 'Pending') {
            return res.status(400).json({ message: 'This request has already been actioned and cannot be forwarded.' });
        }

      
        approval.approver = newApproverId;

        const updatedApproval = await approval.save();

 

        res.status(200).json(updatedApproval);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};