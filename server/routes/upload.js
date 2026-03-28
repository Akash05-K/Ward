const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const authMiddleware = require('../middleware/authMiddleware');
const fs = require('fs');
const path = require('path');

const upload = multer({ dest: 'uploads/' });

// POST /api/upload/image
router.post('/image', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'ward-connect',
      transformation: [{ width: 1200, height: 900, crop: 'limit', quality: 'auto' }],
    });

    // Clean up temp file
    fs.unlinkSync(req.file.path);

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    // Clean up temp file if exists
    if (req.file && req.file.path) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
