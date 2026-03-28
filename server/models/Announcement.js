const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  councillorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  category: {
    type: String,
    enum: ['General', 'Road Work', 'Water Supply', 'Event', 'Alert', 'Other'],
    default: 'General',
  },
  language: { type: String, enum: ['en', 'ta', 'both'], default: 'both' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Announcement', announcementSchema);
