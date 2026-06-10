const express = require('express');
const router = express.Router();

// Temporary test route
router.get('/test', (req, res) => {
    res.json({ message: 'Admin route is working' });
});

module.exports = router;