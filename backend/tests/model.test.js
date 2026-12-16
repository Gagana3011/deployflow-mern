const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Application = require('../models/Application');
const Release = require('../models/Release');
const Deployment = require('../models/Deployment');
const ActivityLog = require('../models/ActivityLog');

const applicationId = new mongoose.Types.ObjectId();
const releaseId = new mongoose.Types.ObjectId();

test('Application accepts valid data', async () => {
    const application = new Application({
        name: 'Test Application',
        technology: 'MERN'
    });

    await assert.doesNotReject(() => application.validate());
    assert.equal(application.status, 'active');
});

test('Application rejects missing name', async () => {
    const application = new Application({
        technology: 'MERN'
    });

    await assert.rejects(() => application.validate(), (error) => Boolean(error.errors?.name));
});

test('Application rejects invalid repository URL', async () => {
    const application = new Application({
        name: 'Test Application',
        technology: 'MERN',
        repositoryUrl: 'invalid-url'
    });

    await assert.rejects(() => application.validate(), (error) => Boolean(error.errors?.repositoryUrl));
});

test('Application rejects invalid status', async () => {
    const application = new Application({
        name: 'Test Application',
        technology: 'MERN',
        status: 'unknown'
    });

    await assert.rejects(() => application.validate(), (error) => Boolean(error.errors?.status));
});

test('Release accepts valid version', async () => {
    const release = new Release({
        application: applicationId,
        version: '1.0.0'
    });

    await assert.doesNotReject(() => release.validate());
});

test('Release rejects invalid version', async () => {
    const release = new Release({
        application: applicationId,
        version: 'version-one'
    });

    await assert.rejects(() => release.validate(), (error) => Boolean(error.errors?.version));
});

test('Release requires application reference', async () => {
    const release = new Release({
        version: '1.0.0'
    });

    await assert.rejects(() => release.validate(), (error) => Boolean(error.errors?.application));
});

test('Release defines compound unique index', async () => {
    const indexes = Release.schema.indexes();

    assert.ok(indexes.some(([fields, options]) =>
        fields.application === 1 &&
        fields.version === 1 &&
        options.unique === true
    ));
});

test('Deployment accepts valid environment', async () => {
    const deployment = new Deployment({
        application: applicationId,
        release: releaseId,
        environment: 'staging'
    });

    await assert.doesNotReject(() => deployment.validate());
    assert.equal(deployment.status, 'pending');
});

test('Deployment rejects invalid environment', async () => {
    const deployment = new Deployment({
        application: applicationId,
        release: releaseId,
        environment: 'unknown'
    });

    await assert.rejects(() => deployment.validate(), (error) => Boolean(error.errors?.environment));
});

test('Deployment rejects invalid status', async () => {
    const deployment = new Deployment({
        application: applicationId,
        release: releaseId,
        environment: 'production',
        status: 'unknown'
    });

    await assert.rejects(() => deployment.validate(), (error) => Boolean(error.errors?.status));
});

test('Deployment rejects invalid approval status', async () => {
    const deployment = new Deployment({
        application: applicationId,
        release: releaseId,
        environment: 'production',
        approvalStatus: 'unknown'
    });

    await assert.rejects(() => deployment.validate(), (error) => Boolean(error.errors?.approvalStatus));
});

test('Activity log accepts valid activity', async () => {
    const activity = new ActivityLog({
        action: 'application.created',
        entityType: 'Application',
        entityId: applicationId,
        description: 'Test application created'
    });

    await assert.doesNotReject(() => activity.validate());
});

test('Activity log rejects invalid entity type', async () => {
    const activity = new ActivityLog({
        action: 'test.action',
        entityType: 'Unknown',
        entityId: applicationId,
        description: 'Test activity'
    });

    await assert.rejects(() => activity.validate(), (error) => Boolean(error.errors?.entityType));
});
