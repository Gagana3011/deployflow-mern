
const Deployment = require('../models/Deployment');
const deploymentService = require('../services/deploymentService');

const getDeployments = async (req, res) => {
    const filter = {};

    const allowedFilters = [
        'application',
        'release',
        'environment',
        'status',
        'approvalStatus'
    ];

    allowedFilters.forEach((field) => {
        if (req.query[field]) {
            filter[field] = req.query[field];
        }
    });

    const deployments = await Deployment.find(filter)
        .populate('application', 'name technology status')
        .populate('release', 'version releaseNotes')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: deployments.length,
        data: deployments
    });
};

const getDeployment = async (req, res) => {
    const deployment = await deploymentService.getDeployment(
        req.params.id
    );

    await deployment.populate([
        {
            path: 'application',
            select: 'name technology status'
        },
        {
            path: 'release',
            select: 'version releaseNotes'
        }
    ]);

    res.status(200).json({
        success: true,
        data: deployment
    });
};

const createDeployment = async (req, res) => {
    const deployment = await deploymentService.createDeployment(
        req.body
    );

    res.status(201).json({
        success: true,
        message: 'Deployment created successfully',
        data: deployment
    });
};

const approveDeployment = async (req, res) => {
    const { approvedBy, decision } = req.body;

    const deployment = await deploymentService.approveDeployment(
        req.params.id,
        approvedBy,
        decision
    );

    res.status(200).json({
        success: true,
        message: `Deployment ${decision} successfully`,
        data: deployment
    });
};

const updateDeploymentStatus = async (req, res) => {
    const {
        status,
        failureReason,
        performedBy
    } = req.body;

    const deployment =
        await deploymentService.updateDeploymentStatus(
            req.params.id,
            status,
            failureReason,
            performedBy
        );

    res.status(200).json({
        success: true,
        message: 'Deployment status updated successfully',
        data: deployment
    });
};

const createRollback = async (req, res) => {
    const { targetId, performedBy } = req.body;

    const rollback = await deploymentService.createRollback(
        req.params.id,
        targetId,
        performedBy
    );

    res.status(201).json({
        success: true,
        message: 'Rollback deployment created successfully',
        data: rollback
    });
};

module.exports = {
    getDeployments,
    getDeployment,
    createDeployment,
    approveDeployment,
    updateDeploymentStatus,
    createRollback
};
