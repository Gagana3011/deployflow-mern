const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../app');

let server;
let baseUrl;

test.before(async () => {
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close(error => {
                if (error) reject(error);
                else resolve();
            });
        });
    }
});

async function request(path, method = 'GET', body) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body !== undefined) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${baseUrl}${path}`, options);

    return {
        status: response.status,
        body: await response.json()
    };
}

test('Root API returns welcome response', async () => {
    const result = await request('/');

    assert.equal(result.status, 200);
    assert.equal(result.body.success, true);
});

test('Health endpoint returns success', async () => {
    const result = await request('/api/health');

    assert.equal(result.status, 200);
    assert.equal(result.body.success, true);
});

test('Readiness endpoint detects disconnected database', async () => {
    const result = await request('/api/health/ready');

    assert.equal(result.status, 503);
    assert.equal(result.body.success, false);
});

test('Unknown API route returns 404', async () => {
    const result = await request('/api/unknown-route');

    assert.equal(result.status, 404);
    assert.equal(result.body.success, false);
});

test('Application rejects invalid MongoDB identifier', async () => {
    const result = await request('/api/applications/invalid-id');

    assert.equal(result.status, 400);
    assert.equal(result.body.success, false);
});

test('Application rejects empty creation request', async () => {
    const result = await request('/api/applications', 'POST', {});

    assert.equal(result.status, 400);
    assert.equal(result.body.success, false);
});

test('Application rejects invalid repository URL', async () => {
    const result = await request('/api/applications', 'POST', {
        name: 'Test Application',
        technology: 'MERN',
        repositoryUrl: 'invalid-url'
    });

    assert.equal(result.status, 400);
});

test('Release rejects invalid version format', async () => {
    const result = await request('/api/releases', 'POST', {
        application: '507f1f77bcf86cd799439011',
        version: 'invalid-version'
    });

    assert.equal(result.status, 400);
});

test('Release rejects invalid application filter', async () => {
    const result = await request(
        '/api/releases?application=invalid-id'
    );

    assert.equal(result.status, 400);
});

test('Deployment rejects invalid environment', async () => {
    const result = await request('/api/deployments', 'POST', {
        application: '507f1f77bcf86cd799439011',
        release: '507f1f77bcf86cd799439012',
        environment: 'unknown'
    });

    assert.equal(result.status, 400);
});

test('Deployment rejects invalid status filter', async () => {
    const result = await request(
        '/api/deployments?status=unknown'
    );

    assert.equal(result.status, 400);
});

test('Deployment rejects invalid approval decision', async () => {
    const result = await request(
        '/api/deployments/507f1f77bcf86cd799439013/approval',
        'PATCH',
        {
            decision: 'unknown',
            approvedBy: 'Test Manager'
        }
    );

    assert.equal(result.status, 400);
});

test('Deployment rejects invalid status update', async () => {
    const result = await request(
        '/api/deployments/507f1f77bcf86cd799439013/status',
        'PATCH',
        {
            status: 'unknown'
        }
    );

    assert.equal(result.status, 400);
});

test('Rollback rejects invalid target identifier', async () => {
    const result = await request(
        '/api/deployments/507f1f77bcf86cd799439013/rollback',
        'POST',
        {
            targetId: 'invalid-id'
        }
    );

    assert.equal(result.status, 400);
});

test('Activity endpoint rejects excessive page size', async () => {
    const result = await request('/api/activities?limit=1000');

    assert.equal(result.status, 400);
});

test('Activity endpoint rejects invalid page number', async () => {
    const result = await request('/api/activities?page=0');

    assert.equal(result.status, 400);
});

test('Malformed JSON returns controlled error response', async () => {
    const response = await fetch(`${baseUrl}/api/applications`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: '{"name":'
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
});