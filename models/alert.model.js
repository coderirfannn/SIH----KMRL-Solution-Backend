import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    message: {
        type: String,
        required: true,
    },
    isRead: {
        type: Boolean,
        required: true,
        default: false,
    },
    link: { type: String },
    document: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
    } ,
    type: {
        type: String,
        enum: ['Assignment', 'StatusUpdate', 'General'],
        default: 'General',
    }


}, { timestamps: true });

const Alert = mongoose.model('Alert', alertSchema);
export default Alert;