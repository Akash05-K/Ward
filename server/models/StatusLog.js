const mongoose = require('mongoose');

const statusLogSchema = new mongoose.Schema({
  complaintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
  fromStatus: { type: String },
  toStatus: { type: String },
  note: { type: String },
  changedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('StatusLog', statusLogSchema);
