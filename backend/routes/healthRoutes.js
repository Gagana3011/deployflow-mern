
const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// Application liveness check
router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'DeployFlow API is running',
        service: 'DeployFlow Backend',
        timestamp: new Date().toISOString()
    });
});

// Database readiness check
router.get('/ready', (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        message: isConnected
            ? 'DeployFlow is ready'
            : 'Database is unavailable',
        database: {
            status: isConnected ? 'connected' : 'unavailable',
            name: isConnected ? mongoose.connection.name : null
        },
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
