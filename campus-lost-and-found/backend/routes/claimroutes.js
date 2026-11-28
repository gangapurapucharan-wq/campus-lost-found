const express = require('express');
const router = express.Router();
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

// Submit Claim
router.post('/', protect, async (req, res) => {
  try {
    const { itemId, proofDescription } = req.body;
    if (!itemId || !proofDescription) {
      return res.status(400).json({ success: false, message: 'Item ID and proof description are required' });
    }
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    if (item.user.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own reported item.' });
    }

    const existingClaim = await Claim.findOne({ item: itemId, claimant: req.user.id });
    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'You have already submitted a claim for this item.' });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user.id,
      proofDescription,
      status: 'Pending'
    });

    await Notification.create({
      user: item.user,
      message: `New claim submitted for "${item.title}".`,
      item: item._id
    });

    res.status(201).json({ success: true, message: 'Claim submitted successfully.', claim });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get My Claims
router.get('/my-claims', protect, async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user.id })
      .populate('item')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Claims For My Items
router.get('/manage', protect, async (req, res) => {
  try {
    const userItems = await Item.find({ user: req.user.id }).select('_id');
    const itemIds = userItems.map(item => item._id);
    const claims = await Claim.find({ item: { $in: itemIds } })
      .populate('item')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Claim Status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

    if (claim.item.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'Approved') {
      claim.item.status = 'Returned';
      await claim.item.save();
    }

    await Notification.create({
      user: claim.claimant,
      message: `Your claim for "${claim.item.title}" has been ${status}.`,
      item: claim.item._id
    });

    res.json({ success: true, message: 'Claim updated successfully', claim });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
