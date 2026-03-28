const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Upvote = require('../models/Upvote');
const StatusLog = require('../models/StatusLog');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// GET /api/complaints
router.get('/', async (req, res) => {
  try {
    const { status, category, sort = '-createdAt', page = 1, limit = 20, resident } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (resident) filter.residentId = resident;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Complaint.countDocuments(filter);
    const complaints = await Complaint.find(filter)
      .populate('residentId', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({ complaints, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/complaints/:id
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('residentId', 'name email phone');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    const logs = await StatusLog.find({ complaintId: req.params.id }).sort('changedAt');
    res.json({ complaint, logs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/complaints
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'resident') return res.status(403).json({ message: 'Only residents can submit complaints' });
    const { title, description, category, photoUrls, location } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description are required' });

    const complaint = await Complaint.create({
      residentId: req.user.id,
      title,
      description,
      category: category || 'Other',
      photoUrls: photoUrls || [],
      location: location || {},
    });
    await StatusLog.create({ complaintId: complaint._id, fromStatus: null, toStatus: 'New', note: 'Complaint submitted' });
    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/complaints/:id/status
router.patch('/:id/status', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const { status, councillorNote, forwardedTo } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const fromStatus = complaint.status;
    if (status) complaint.status = status;
    if (councillorNote !== undefined) complaint.councillorNote = councillorNote;
    if (forwardedTo !== undefined) complaint.forwardedTo = forwardedTo;
    await complaint.save();

    await StatusLog.create({
      complaintId: complaint._id,
      fromStatus,
      toStatus: status || fromStatus,
      note: councillorNote || '',
      changedAt: new Date(),
    });

    // Emit real-time update
    req.app.get('io').emit('status-update', { complaintId: complaint._id, newStatus: complaint.status });

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/complaints/:id
router.delete('/:id', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    await StatusLog.deleteMany({ complaintId: req.params.id });
    await Upvote.deleteMany({ complaintId: req.params.id });
    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/complaints/:id/upvote
router.post('/:id/upvote', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'resident') return res.status(403).json({ message: 'Only residents can upvote' });
    const existing = await Upvote.findOne({ complaintId: req.params.id, residentId: req.user.id });
    if (existing) return res.status(409).json({ message: 'Already upvoted' });

    await Upvote.create({ complaintId: req.params.id, residentId: req.user.id });
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvoteCount: 1 } },
      { new: true }
    );
    res.json({ upvoteCount: complaint.upvoteCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/complaints/:id/upvote
router.delete('/:id/upvote', authMiddleware, async (req, res) => {
  try {
    const upvote = await Upvote.findOneAndDelete({ complaintId: req.params.id, residentId: req.user.id });
    if (!upvote) return res.status(404).json({ message: 'Upvote not found' });
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvoteCount: -1 } },
      { new: true }
    );
    res.json({ upvoteCount: complaint.upvoteCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/complaints/:id/upvote/check
router.get('/:id/upvote/check', authMiddleware, async (req, res) => {
  try {
    const upvote = await Upvote.findOne({ complaintId: req.params.id, residentId: req.user.id });
    res.json({ upvoted: !!upvote });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
