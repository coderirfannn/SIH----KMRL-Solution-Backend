import mongoose from 'mongoose';

const approvalSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Document', 
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', 
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    managerComments: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, 
  }
);

const Approval = mongoose.model('Approval', approvalSchema);

export default Approval;