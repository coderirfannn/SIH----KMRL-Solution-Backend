import Alert from '../models/alert.model.js';
import User from '../models/user.model.js'; 


export const getMyAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};


export const getAssignedToMe = async (req, res) => {
    try {

        const assignments = await Alert.find({ 
            user: req.user._id,
            message: { $regex: /assigned a document to you/i },
            type: 'Assignment'
        })
        .sort({ createdAt: -1 })
        .populate({ 
            path: 'document',
            select: 'originalName status approvalStatus'
        });

        res.json(assignments);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};