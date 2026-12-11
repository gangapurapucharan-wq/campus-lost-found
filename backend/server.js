const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/authroutes');
const itemRoutes = require('./routes/itemroutes');
const claimRoutes = require('./routes/claimroutes');
const notificationRoutes = require('./routes/notificationroutes');
const adminRoutes = require('./routes/adminroutes');

const app = express();

const PORT = process.env.PORT || 5002;


// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Static files
app.use('/uploads', express.static(uploadsDir));
app.use(express.static(path.join(__dirname, '../frontend')));


// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);


// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});


// Database Connection + Start Server
mongoose.connect(process.env.MONGO_URI)
.then(() => {

    console.log("MongoDB connected successfully to DB: lostandfound");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });

})
.catch((err) => {

    console.log("MongoDB connection error:", err);

});