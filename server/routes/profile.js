const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Announcement = require('../models/Announcement');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const PDFDocument = require('pdfkit');

// GET /api/profile/public
router.get('/public', async (req, res) => {
  try {
    const councillor = await User.findOne({ role: 'councillor' }).select('-password');
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const byCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    res.json({
      councillor,
      stats: { total, resolved, resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(1) : 0 },
      byCategory,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/profile/report/pdf
router.get('/report/pdf', authMiddleware, roleMiddleware('councillor'), async (req, res) => {
  try {
    const councillor = req.user;
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const pending = total - resolved;
    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : 0;

    const byCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
      { $sort: { count: -1 } },
    ]);

    const byMonth = await Complaint.aggregate([
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    const announcements = await Announcement.find().sort('-createdAt').limit(10);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="WardConnect-Report-${Date.now()}.pdf"`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, doc.page.width, 120).fill('#0A1628');
    doc.fill('white').fontSize(28).font('Helvetica-Bold').text('WARD CONNECT', 50, 35);
    doc.fontSize(14).font('Helvetica').text('Councillor Work Report', 50, 70);
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, 50, 90);

    doc.moveDown(5);

    // Councillor info
    doc.fill('#0A1628').fontSize(18).font('Helvetica-Bold').text('Councillor Information', 50, 140);
    doc.moveTo(50, 162).lineTo(545, 162).stroke('#F5A623');
    doc.fill('#333').fontSize(12).font('Helvetica').text(`Name: ${councillor.name}`, 50, 170);
    doc.text(`Ward: ${councillor.ward || 'Ward 42'}`, 50, 188);
    doc.text(`Email: ${councillor.email}`, 50, 206);

    // Stats
    doc.fill('#0A1628').fontSize(18).font('Helvetica-Bold').text('Complaint Statistics', 50, 240);
    doc.moveTo(50, 262).lineTo(545, 262).stroke('#F5A623');

    const statsY = 275;
    const drawStatBox = (x, y, label, value, color) => {
      doc.rect(x, y, 110, 60).fill(color);
      doc.fill('white').fontSize(22).font('Helvetica-Bold').text(value, x + 10, y + 10, { width: 90, align: 'center' });
      doc.fontSize(9).font('Helvetica').text(label, x + 5, y + 40, { width: 100, align: 'center' });
    };
    drawStatBox(50, statsY, 'Total Complaints', total, '#0A1628');
    drawStatBox(175, statsY, 'Resolved', resolved, '#27ae60');
    drawStatBox(300, statsY, 'Pending', pending, '#e67e22');
    drawStatBox(425, statsY, 'Resolution Rate', `${resolutionRate}%`, '#F5A623');

    // By Category table
    doc.fill('#0A1628').fontSize(16).font('Helvetica-Bold').text('Complaints by Category', 50, 365);
    doc.moveTo(50, 385).lineTo(545, 385).stroke('#F5A623');

    let catY = 395;
    doc.fill('#0A1628').fontSize(10).font('Helvetica-Bold');
    doc.text('Category', 55, catY);
    doc.text('Total', 300, catY, { width: 80, align: 'right' });
    doc.text('Resolved', 395, catY, { width: 80, align: 'right' });
    doc.text('Rate', 480, catY, { width: 60, align: 'right' });
    catY += 18;

    byCategory.forEach((row, i) => {
      if (catY > 720) { doc.addPage(); catY = 50; }
      const bg = i % 2 === 0 ? '#f8f9fa' : 'white';
      doc.rect(50, catY - 3, 495, 18).fill(bg);
      const rate = row.count > 0 ? ((row.resolved / row.count) * 100).toFixed(0) : 0;
      doc.fill('#333').fontSize(10).font('Helvetica');
      doc.text(row._id || 'Other', 55, catY);
      doc.text(row.count.toString(), 300, catY, { width: 80, align: 'right' });
      doc.text(row.resolved.toString(), 395, catY, { width: 80, align: 'right' });
      doc.text(`${rate}%`, 480, catY, { width: 60, align: 'right' });
      catY += 18;
    });

    // Monthly Stats
    catY += 20;
    if (catY > 650) { doc.addPage(); catY = 50; }
    doc.fill('#0A1628').fontSize(16).font('Helvetica-Bold').text('Monthly Statistics', 50, catY);
    catY += 20;
    doc.moveTo(50, catY).lineTo(545, catY).stroke('#F5A623');
    catY += 10;
    doc.fill('#0A1628').fontSize(10).font('Helvetica-Bold');
    doc.text('Month', 55, catY);
    doc.text('Total', 350, catY, { width: 80, align: 'right' });
    doc.text('Resolved', 440, catY, { width: 80, align: 'right' });
    catY += 18;

    byMonth.forEach((row, i) => {
      if (catY > 720) { doc.addPage(); catY = 50; }
      const bg = i % 2 === 0 ? '#f8f9fa' : 'white';
      doc.rect(50, catY - 3, 495, 18).fill(bg);
      doc.fill('#333').fontSize(10).font('Helvetica');
      doc.text(`${monthNames[row._id.month - 1]} ${row._id.year}`, 55, catY);
      doc.text(row.total.toString(), 350, catY, { width: 80, align: 'right' });
      doc.text(row.resolved.toString(), 440, catY, { width: 80, align: 'right' });
      catY += 18;
    });

    // Announcements
    if (announcements.length > 0) {
      catY += 20;
      if (catY > 650) { doc.addPage(); catY = 50; }
      doc.fill('#0A1628').fontSize(16).font('Helvetica-Bold').text('Recent Announcements', 50, catY);
      catY += 20;
      doc.moveTo(50, catY).lineTo(545, catY).stroke('#F5A623');
      catY += 10;
      announcements.forEach((ann) => {
        if (catY > 700) { doc.addPage(); catY = 50; }
        doc.fill('#F5A623').fontSize(10).font('Helvetica-Bold').text(`• ${ann.title}`, 55, catY);
        catY += 15;
        doc.fill('#555').fontSize(9).font('Helvetica').text(ann.body.substring(0, 120) + (ann.body.length > 120 ? '...' : ''), 65, catY, { width: 480 });
        catY += 25;
      });
    }

    // Footer
    doc.rect(0, doc.page.height - 40, doc.page.width, 40).fill('#0A1628');
    doc.fill('white').fontSize(9).font('Helvetica').text(
      `Ward Connect — Empowering Local Governance | Report generated on ${new Date().toLocaleString('en-IN')}`,
      0, doc.page.height - 25, { align: 'center' }
    );

    doc.end();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
