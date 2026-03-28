const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// GET /api/dashboard/stats
router.get('/stats', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const pending = await Complaint.countDocuments({ status: { $ne: 'Resolved' } });
    const newCount = await Complaint.countDocuments({ status: 'New' });
    const inProgress = await Complaint.countDocuments({ status: 'In Progress' });
    const forwarded = await Complaint.countDocuments({ status: 'Forwarded' });
    const inReview = await Complaint.countDocuments({ status: 'In Review' });
    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : 0;

    res.json({ total, resolved, pending, newCount, inProgress, forwarded, inReview, resolutionRate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/by-category
router.get('/by-category', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const data = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/by-month
router.get('/by-month', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const data = await Complaint.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
