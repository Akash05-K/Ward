const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['Roads', 'Water', 'Drainage', 'Electricity', 'Sanitation', 'Street Lights', 'Parks', 'Other'],
      default: 'Other',
    },
    photoUrls: [String],
    location: {
      lat: Number,
      lng: Number,
      address: String,
    },
    upvoteCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['New', 'In Review', 'Forwarded', 'In Progress', 'Resolved'],
      default: 'New',
    },
    forwardedTo: { type: String },
    councillorNote: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
