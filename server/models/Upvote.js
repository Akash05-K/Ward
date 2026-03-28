const mongoose = require('mongoose');

const upvoteSchema = new mongoose.Schema({
  complaintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

upvoteSchema.index({ complaintId: 1, residentId: 1 }, { unique: true });

module.exports = mongoose.model('Upvote', upvoteSchema);
