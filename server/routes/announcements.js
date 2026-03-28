const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// GET /api/announcements
router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort('-createdAt').populate('councillorId', 'name');
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/announcements
router.post('/', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const { title, body, category, language } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Title and body required' });
    const ann = await Announcement.create({ councillorId: req.user.id, title, body, category, language });
    res.status(201).json(ann);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/announcements/:id
router.patch('/:id', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/announcements/:id
router.delete('/:id', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndDelete(req.params.id);
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
