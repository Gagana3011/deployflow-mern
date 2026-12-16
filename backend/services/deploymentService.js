
const Application = require('../models/Application');
const Release = require('../models/Release');
const Deployment = require('../models/Deployment');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activityService');

const allowedTransitions = {
    pending: ['in-progress', 'cancelled'],
    'in-progress': ['successful', 'failed', 'cancelled'],
    successful: [],
    failed: [],
    cancelled: []
};

const getDeployment = async (id) => {
    const deployment = await Deployment.findById(id);

    if (!deployment) {
        throw new AppError('Deployment not found', 404);
    }

    return deployment;
};

const ensureActiveApplication = async (id) => {
    const application = await Application.findById(id);

    if (!application) {
        throw new AppError('Application not found', 404);
    }

    if (application.status !== 'active') {
        throw new AppError('Application is archived', 409);
    }

    return application;
};

const ensureSuccessfulStaging = async (releaseId) => {
    const staging = await Deployment.exists({
        release: releaseId,
        environment: 'staging',
        status: 'successful'
    });

    if (!staging) {
        throw new AppError(
            'Successful staging deployment is required',
            409
        );
    }
};

const recordActivity = async (
    deployment,
    action,
    description,
    performedBy
) => {
    await logActivity({
        action,
        entityType: 'Deployment',
        entityId: deployment._id,
        description,
        performedBy,
        metadata: {
            applicationId: deployment.application,
            releaseId: deployment.release,
            environment: deployment.environment,
            status: deployment.status,
            isRollback: deployment.isRollback
        }
    });
};

const createDeployment = async ({
    application,
    release,
    environment,
    deployedBy = 'Developer'
}) => {
    await ensureActiveApplication(application);

    const releaseRecord = await Release.findOne({
        _id: release,
        application
    });

    if (!releaseRecord) {
        throw new AppError(
            'Release does not belong to this application',
            400
        );
    }

    const deployment = await Deployment.create({
        application,
        release,
        environment,
        deployedBy,
        status: 'pending',
        approvalStatus:
            environment === 'production'
                ? 'pending'
                : 'not-required'
    });

    await recordActivity(
        deployment,
        'deployment.created',
        `Deployment created for ${environment}`,
        deployedBy
    );

    return deployment;
};

const approveDeployment = async (
    id,
    approvedBy,
    decision
) => {
    const deployment = await getDeployment(id);

    if (deployment.environment !== 'production') {
        throw new AppError(
            'Approval is only required for production',
            400
        );
    }

    if (
        deployment.status !== 'pending' ||
        deployment.approvalStatus !== 'pending'
    ) {
        throw new AppError(
            'Deployment is not awaiting approval',
            409
        );
    }

    if (!['approved', 'rejected'].includes(decision)) {
        throw new AppError('Invalid approval decision', 400);
    }

    if (decision === 'approved') {
        await ensureActiveApplication(deployment.application);
        await ensureSuccessfulStaging(deployment.release);
    }

    const updates = {
        approvalStatus: decision,
        approvedBy,
        approvedAt: new Date()
    };

    if (decision === 'rejected') {
        updates.status = 'cancelled';
        updates.completedAt = new Date();
    }

    const updated = await Deployment.findOneAndUpdate(
        {
            _id: id,
            status: 'pending',
            approvalStatus: 'pending'
        },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!updated) {
        throw new AppError(
            'Deployment was modified by another request',
            409
        );
    }

    await recordActivity(
        updated,
        `deployment.${decision}`,
        `Production deployment ${decision}`,
        approvedBy
    );

    return updated;
};

const updateDeploymentStatus = async (
    id,
    status,
    failureReason = '',
    performedBy = 'Developer'
) => {
    const deployment = await getDeployment(id);

    const allowed = allowedTransitions[deployment.status] || [];

    if (!allowed.includes(status)) {
        throw new AppError(
            `Invalid transition from ${deployment.status} to ${status}`,
            409
        );
    }

    if (status === 'in-progress') {
        await ensureActiveApplication(deployment.application);

        if (deployment.environment === 'production') {
            if (deployment.approvalStatus !== 'approved') {
                throw new AppError(
                    'Production approval is required',
                    409
                );
            }

            await ensureSuccessfulStaging(deployment.release);
        }
    }

    if (status === 'failed' && !failureReason.trim()) {
        throw new AppError(
            'Failure reason is required',
            400
        );
    }

    const updates = { status };

    if (status === 'in-progress') {
        updates.startedAt = new Date();
    }

    if (['successful', 'failed', 'cancelled'].includes(status)) {
        updates.completedAt = new Date();
    }

    if (status === 'failed') {
        updates.failureReason = failureReason.trim();
    }

    const updated = await Deployment.findOneAndUpdate(
        {
            _id: id,
            status: deployment.status,
            approvalStatus: deployment.approvalStatus
        },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!updated) {
        throw new AppError(
            'Deployment status changed concurrently',
            409
        );
    }

    await recordActivity(
        updated,
        'deployment.status.updated',
        `Deployment changed from ${deployment.status} to ${status}`,
        performedBy
    );

    return updated;
};

const createRollback = async (
    id,
    targetId,
    performedBy = 'Developer'
) => {
    const source = await getDeployment(id);
    const target = await getDeployment(targetId);

    await ensureActiveApplication(source.application);

    if (!['successful', 'failed'].includes(source.status)) {
        throw new AppError(
            'Only completed successful or failed deployments can be rolled back',
            409
        );
    }

    if (
        source._id.equals(target._id) ||
        !source.application.equals(target.application) ||
        source.environment !== target.environment ||
        source.release.equals(target.release) ||
        target.status !== 'successful' ||
        !target.completedAt ||
        !source.completedAt ||
        target.completedAt >= source.completedAt
    ) {
        throw new AppError(
            'Invalid rollback target. Select a previous successful deployment of a different release in the same environment',
            400
        );
    }

    const rollback = await Deployment.create({
        application: source.application,
        release: target.release,
        environment: source.environment,
        status: 'pending',
        approvalStatus:
            source.environment === 'production'
                ? 'pending'
                : 'not-required',
        deployedBy: performedBy,
        isRollback: true,
        rollbackOf: source._id,
        rollbackTarget: target._id
    });

    await recordActivity(
        rollback,
        'deployment.rollback.created',
        `Rollback created for ${source.environment}`,
        performedBy
    );

    return rollback;
};

module.exports = {
    getDeployment,
    createDeployment,
    approveDeployment,
    updateDeploymentStatus,
    createRollback
};
