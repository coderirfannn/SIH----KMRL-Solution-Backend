import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true, 
    },
    storageUrl: {
      type: String,
      required: true, 
    },
    fileType: {
      type: String,
      required: true, 
    },
    status: {
      type: String,
      required: true,
      enum: ['Processing', 'Completed', 'Error'],
      default: 'Processing',
    },
      approvalStatus: {
        type: String,
        enum: ['Not Requested', 'Pending', 'Approved', 'Rejected'],
        default: 'Not Requested',
    },
    summary: {
      type: String,
      default: '',
    },
    classification: {
      type: String, 
      default: 'Unclassified',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId, 
      required: true,
      ref: 'User',
    },
  },
  {
    timestamps: true, 
  }
);

const Document = mongoose.model('Document', documentSchema);

export default Document;
