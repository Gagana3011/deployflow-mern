
const Release = require('../models/Release');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const { logActivity } = require('../services/activityService');

const getReleases = async (req, res) => {
    const filter = {};

    if (req.query.application) {
        filter.application = req.query.application;
    }

    const releases = await Release.find(filter)
        .populate('application', 'name technology status')
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        count: releases.length,
        data: releases
    });
};

const getRelease = async (req, res) => {
    const release = await Release.findById(req.params.id)
        .populate('application', 'name technology status');

    if (!release) {
        throw new AppError('Release not found', 404);
    }

    res.json({
        success: true,
        data: release
    });
};

const createRelease = async (req, res) => {
    const {
        application,
        version,
        releaseNotes,
        createdBy
    } = req.body;

    const app = await Application.findById(application);

    if (!app) {
        throw new AppError('Application not found', 404);
    }

    if (app.status !== 'active') {
        throw new AppError(
            'Cannot create releases for archived applications',
            409
        );
    }

    const existingRelease = await Release.findOne({
        application,
        version
    });

    if (existingRelease) {
        throw new AppError(
            'This version already exists for the application',
            409
        );
    }

    const release = await Release.create({
        application,
        version,
        releaseNotes,
        createdBy
    });

    await logActivity({
        action: 'release.created',
        entityType: 'Release',
        entityId: release._id,
        description: `Release ${version} created for ${app.name}`,
        performedBy: release.createdBy,
        metadata: {
            applicationId: app._id,
            version
        }
    });

    res.status(201).json({
        success: true,
        message: 'Release created successfully',
        data: release
    });
};

module.exports = {
    getReleases,
    getRelease,
    createRelease
};
