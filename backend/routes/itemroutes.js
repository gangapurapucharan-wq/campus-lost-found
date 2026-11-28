const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadmiddleware');

// Get all items
router.get('/', async (req, res) => {
  try {
    const { type, search, category } = req.query;
    const filter = {};
    if (type && type !== 'All') filter.type = type;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }
    const items = await Item.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get logged-in user's items
router.get('/my-items', protect, async (req, res) => {
  try {
    const items = await Item.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create item
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, type, location, date } = req.body;
    if (!title || !description || !type || !location || !date) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    const item = await Item.create({
      title,
      description,
      category: category || 'Other',
      type,
      location,
      date,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      user: req.user.id
    });
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete item
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (item.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await item.deleteOne();
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
