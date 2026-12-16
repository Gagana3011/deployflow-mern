const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Application = require('../models/Application');
const Release = require('../models/Release');
const Deployment = require('../models/Deployment');
const ActivityLog = require('../models/ActivityLog');

const service = require('../services/deploymentService');

const appId = new mongoose.Types.ObjectId();
const releaseId = new mongoose.Types.ObjectId();
const deploymentId = new mongoose.Types.ObjectId();

function makeDeployment(overrides = {}) {
    return {
        _id: deploymentId,
        application: appId,
        release: releaseId,
        environment: 'development',
        status: 'pending',
        approvalStatus: 'not-required',
        isRollback: false,
        ...overrides
    };
}

function mockActiveApplication(t) {
    t.mock.method(Application, 'findById', async () => ({
        _id: appId,
        status: 'active'
    }));
}

function mockActivityLogging(t) {
    t.mock.method(ActivityLog, 'create', async data => data);
}

test('Rejects deployment creation for missing application', async t => {
    t.mock.method(Application, 'findById', async () => null);

    await assert.rejects(
        () => service.createDeployment({
            application: appId,
            release: releaseId,
            environment: 'development'
        }),
        { statusCode: 404 }
    );
});

test('Rejects deployment creation for archived application', async t => {
    t.mock.method(Application, 'findById', async () => ({
        status: 'archived'
    }));

    await assert.rejects(
        () => service.createDeployment({
            application: appId,
            release: releaseId,
            environment: 'development'
        }),
        { statusCode: 409 }
    );
});

test('Rejects release belonging to another application', async t => {
    mockActiveApplication(t);

    t.mock.method(Release, 'findOne', async () => null);

    await assert.rejects(
        () => service.createDeployment({
            application: appId,
            release: releaseId,
            environment: 'development'
        }),
        { statusCode: 400 }
    );
});

test('Production deployment requires pending approval initially', async t => {
    mockActiveApplication(t);
    mockActivityLogging(t);

    t.mock.method(Release, 'findOne', async () => ({
        _id: releaseId
    }));

    t.mock.method(Deployment, 'create', async data => ({
        _id: deploymentId,
        ...data
    }));

    const result = await service.createDeployment({
        application: appId,
        release: releaseId,
        environment: 'production'
    });

    assert.equal(result.status, 'pending');
    assert.equal(result.approvalStatus, 'pending');
});

test('Rejects invalid deployment status transition', async t => {
    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment({ status: 'successful' })
    );

    await assert.rejects(
        () => service.updateDeploymentStatus(
            deploymentId, 'in-progress'
        ),
        { statusCode: 409 }
    );
});

test('Rejects production execution without approval', async t => {
    mockActiveApplication(t);

    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment({
            environment: 'production',
            approvalStatus: 'pending'
        })
    );

    await assert.rejects(
        () => service.updateDeploymentStatus(
            deploymentId, 'in-progress'
        ),
        { statusCode: 409 }
    );
});

test('Rejects production approval without successful staging', async t => {
    mockActiveApplication(t);

    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment({
            environment: 'production',
            approvalStatus: 'pending'
        })
    );

    t.mock.method(Deployment, 'exists', async () => null);

    await assert.rejects(
        () => service.approveDeployment(
            deploymentId, 'Test Manager', 'approved'
        ),
        { statusCode: 409 }
    );
});

test('Rejects approval for non-production deployment', async t => {
    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment()
    );

    await assert.rejects(
        () => service.approveDeployment(
            deploymentId, 'Test Manager', 'approved'
        ),
        { statusCode: 400 }
    );
});

test('Requires failure reason for failed deployment', async t => {
    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment({ status: 'in-progress' })
    );

    await assert.rejects(
        () => service.updateDeploymentStatus(
            deploymentId, 'failed', ''
        ),
        { statusCode: 400 }
    );
});

test('Allows valid development deployment transition', async t => {
    mockActiveApplication(t);
    mockActivityLogging(t);

    const deployment = makeDeployment();

    t.mock.method(Deployment, 'findById', async () =>
        deployment
    );

    t.mock.method(
        Deployment,
        'findOneAndUpdate',
        async (filter, update) => ({
            ...deployment,
            ...update.$set
        })
    );

    const result = await service.updateDeploymentStatus(
        deploymentId, 'in-progress'
    );

    assert.equal(result.status, 'in-progress');
    assert.ok(result.startedAt instanceof Date);
});

test('Rejects concurrent deployment status modification', async t => {
    mockActiveApplication(t);

    t.mock.method(Deployment, 'findById', async () =>
        makeDeployment()
    );

    t.mock.method(
        Deployment, 'findOneAndUpdate', async () => null
    );

    await assert.rejects(
        () => service.updateDeploymentStatus(
            deploymentId, 'in-progress'
        ),
        { statusCode: 409 }
    );
});

test('Rejects rollback target from another environment', async t => {
    mockActiveApplication(t);

    const targetId = new mongoose.Types.ObjectId();

    const source = makeDeployment({
        environment: 'production',
        status: 'failed',
        completedAt: new Date('2026-12-15T12:00:00Z')
    });

    const target = makeDeployment({
        _id: targetId,
        release: new mongoose.Types.ObjectId(),
        environment: 'staging',
        status: 'successful',
        completedAt: new Date('2026-12-14T12:00:00Z')
    });

    t.mock.method(Deployment, 'findById', async id =>
        id.equals(deploymentId) ? source : target
    );

    await assert.rejects(
        () => service.createRollback(deploymentId, targetId),
        { statusCode: 400 }
    );
});

test('Creates valid rollback with preserved history references', async t => {
    mockActiveApplication(t);
    mockActivityLogging(t);

    const targetId = new mongoose.Types.ObjectId();
    const previousReleaseId = new mongoose.Types.ObjectId();

    const source = makeDeployment({
        environment: 'production',
        status: 'failed',
        completedAt: new Date('2026-12-15T12:00:00Z')
    });

    const target = makeDeployment({
        _id: targetId,
        release: previousReleaseId,
        environment: 'production',
        status: 'successful',
        completedAt: new Date('2026-12-14T12:00:00Z')
    });

    t.mock.method(Deployment, 'findById', async id =>
        id.equals(deploymentId) ? source : target
    );

    t.mock.method(Deployment, 'create', async data => ({
        _id: new mongoose.Types.ObjectId(),
        ...data
    }));

    const result = await service.createRollback(
        deploymentId, targetId
    );

    assert.equal(result.isRollback, true);
    assert.equal(result.status, 'pending');
    assert.equal(result.approvalStatus, 'pending');
    assert.ok(result.release.equals(previousReleaseId));
    assert.ok(result.rollbackOf.equals(deploymentId));
    assert.ok(result.rollbackTarget.equals(targetId));
});