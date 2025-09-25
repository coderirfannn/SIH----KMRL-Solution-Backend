import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';

import Document from '../models/document.model.js';
import Approval from '../models/approval.model.js';


export const getMyProfile = async (req, res) => {
  
    res.json(req.user);
};

export const getManagers = async (req, res) => {
    try {
        const managers = await User.find({ role: 'Manager' }).select('_id name');
        res.json(managers);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

export const getMyHistory = async (req, res) => {
    try {
        const userId = req.user._id;

      
        const uploads = await Document.find({ uploadedBy: userId }).sort({ createdAt: -1 });
        
        const approvals = await Approval.find({ $or: [{ requester: userId }, { approver: userId }] })
            .populate('document', 'originalName')
            .sort({ createdAt: -1 });

    
        const history = [
            ...uploads.map(doc => ({ type: 'UPLOAD', item: doc, date: doc.createdAt })),
            ...approvals.map(app => ({ type: 'APPROVAL', item: app, date: app.createdAt }))
        ];

    
        history.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json(history);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

export const getStaff = async (req, res) => {
    try {
        const staff = await User.find({ role: 'Staff' }).select('_id name');
        res.json(staff);
    } catch (error) { res.status(500).json({ message: 'Server Error' }); }
};

export const createUser = async (req, res) => {
    try {
        const { name, email, password, role, department } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            department,
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
        });

    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};