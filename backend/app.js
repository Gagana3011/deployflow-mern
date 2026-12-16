const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const healthRoutes = require('./routes/healthRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const releaseRoutes = require('./routes/releaseRoutes');
const deploymentRoutes = require('./routes/deploymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const activityRoutes = require('./routes/activityRoutes');

const {
    notFound,
    errorHandler
} = require('./middleware/errorHandler');

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to DeployFlow API'
    });
});

app.use('/api/health', healthRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/releases', releaseRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activities', activityRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;