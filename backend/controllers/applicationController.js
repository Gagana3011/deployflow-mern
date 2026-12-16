
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const { logActivity } = require('../services/activityService');

const getApplications = async (req, res) => {
    const filter = {};

    if (['active', 'archived'].includes(req.query.status)) {
        filter.status = req.query.status;
    }

    const applications = await Application.find(filter)
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        count: applications.length,
        data: applications
    });
};

const getApplication = async (req, res) => {
    const application = await Application.findById(req.params.id);

    if (!application) {
        throw new AppError('Application not found', 404);
    }

    res.json({
        success: true,
        data: application
    });
};

const createApplication = async (req, res) => {
    const { name, description, repositoryUrl, technology } = req.body;

    const application = await Application.create({
        name,
        description,
        repositoryUrl,
        technology
    });

    await logActivity({
        action: 'application.created',
        entityType: 'Application',
        entityId: application._id,
        description: `Application created: ${application.name}`
    });

    res.status(201).json({
        success: true,
        message: 'Application created successfully',
        data: application
    });
};

const updateApplication = async (req, res) => {
    const application = await Application.findById(req.params.id);

    if (!application) {
        throw new AppError('Application not found', 404);
    }

    const allowedFields = [
        'name',
        'description',
        'repositoryUrl',
        'technology',
        'status'
    ];

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            application[field] = req.body[field];
        }
    }

    await application.save();

    await logActivity({
        action: 'application.updated',
        entityType: 'Application',
        entityId: application._id,
        description: `Application updated: ${application.name}`
    });

    res.json({
        success: true,
        message: 'Application updated successfully',
        data: application
    });
};

const deleteApplication = async (req, res) => {
    const application = await Application.findById(req.params.id);

    if (!application) {
        throw new AppError('Application not found', 404);
    }

    if (application.status === 'archived') {
        throw new AppError('Application is already archived', 409);
    }

    application.status = 'archived';
    await application.save();

    await logActivity({
        action: 'application.archived',
        entityType: 'Application',
        entityId: application._id,
        description: `Application archived: ${application.name}`
    });

    res.json({
        success: true,
        message: 'Application archived successfully',
        data: application
    });
};

module.exports = {
    getApplications,
    getApplication,
    createApplication,
    updateApplication,
    deleteApplication
};
