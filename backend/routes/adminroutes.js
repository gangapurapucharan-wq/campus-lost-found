const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [usersCount, itemsCount, claimsCount] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Claim.countDocuments()
    ]);
    res.json({ success: true, stats: { usersCount, itemsCount, claimsCount } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/claims', protect, adminOnly, async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
