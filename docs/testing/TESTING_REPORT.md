# Software Testing and Quality Assurance Report

## DeployFlow — Software Deployment, Release & Rollback Management Platform

**Developer:** Gagana P  
**Assessment:** Software Developer Intern — Frigga Cloud Labs  
**Technology Stack:** MongoDB, Express.js, React.js and Node.js  
**Testing Framework:** Node.js Built-in Test Runner

---

## 1. Introduction

While developing DeployFlow, I wanted to ensure that the application worked correctly under both normal and unexpected conditions.

Since the project involves release management, production approvals and rollback operations, simply checking whether the interface worked was not sufficient. It was equally important to verify that the backend prevented invalid operations and maintained consistent deployment records.

I followed a combination of manual testing, automated testing, database verification, frontend validation and dependency security checks.

## 2. Testing Objectives

The main objectives of testing were to verify that:

- Applications and releases could be created and retrieved correctly.
- Duplicate release versions were prevented.
- Deployments followed valid status transitions.
- Production deployments required approval and successful staging.
- Failed deployments included a failure reason.
- Rollbacks used valid previous releases.
- Deployment history remained intact.
- Invalid API requests returned meaningful error responses.
- Frontend components displayed backend data correctly.
- The application could successfully complete a production build.

## 3. Testing Environment

| Component | Technology |
|---|---|
| Operating System | Windows |
| Development Environment | Visual Studio Code |
| Backend Runtime | Node.js v22.15.0 |
| Package Manager | npm v10.9.2 |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| Database Library | Mongoose |
| Frontend | React.js with Vite |
| API Testing | PowerShell and Fetch API |
| Automated Testing | node:test and node:assert/strict |
| Static Code Analysis | ESLint |
| AI-Assisted Review | Code0 |

The backend was executed locally on port 5000, while the frontend development server ran on port 5173.

MongoDB Atlas was used to verify actual data persistence during manual integration testing.

## 4. Testing Strategy

I divided the testing process into several stages rather than relying on a single testing method.

| Testing Method | Purpose |
|---|---|
| Manual API Testing | Verify API responses and database-backed operations |
| Model Validation Testing | Verify schema constraints and required fields |
| API Contract Testing | Verify routing, request validation and error handling |
| Service Unit Testing | Verify deployment business rules independently |
| Frontend Testing | Inspect user-facing workflows and API integration |
| Static Analysis | Identify JavaScript and React code-quality issues |
| Build Verification | Confirm that the frontend can be compiled successfully |
| Dependency Security Audit | Identify known dependency vulnerabilities |

This approach helped me identify issues at different stages of development and verify corrections before continuing.

## 5. Manual API and Workflow Testing

I initially tested the backend using PowerShell requests. This allowed me to examine API responses directly before connecting the frontend.

### 5.1 Application and Release Management

| Test Scenario | Expected Result | Observed Result |
|---|---|---|
| Create a valid application | Application created successfully | Passed |
| Retrieve an application | Correct application details returned | Passed |
| Create a valid release | Release associated with the application | Passed |
| Retrieve release details | Correct release and application information returned | Passed |
| Create a duplicate release version | Request rejected with HTTP 409 | Passed |
| Access an invalid API route | Controlled HTTP 404 response | Passed |

The duplicate release test was particularly important because multiple releases with the same version for a single application could create ambiguity during deployment and rollback operations.

### 5.2 Deployment Lifecycle

| Test Scenario | Expected Result | Observed Result |
|---|---|---|
| Create a development deployment | Deployment created with pending status | Passed |
| Start a development deployment | Status changes to in-progress | Passed |
| Complete a development deployment | Status changes to successful | Passed |
| Execute production without approval | Request rejected with HTTP 409 | Passed |
| Approve production without successful staging | Request rejected with HTTP 409 | Passed |
| Complete a staging deployment | Successful staging recorded | Passed |
| Approve production after successful staging | Approval recorded | Passed |
| Execute an approved production deployment | Deployment progresses successfully | Passed |
| Restart a completed deployment | Invalid transition rejected | Passed |
| Mark a deployment failed without a reason | Request rejected with HTTP 400 | Passed |
| Record a failure with a valid reason | Failed deployment and reason preserved | Passed |

These tests helped verify that deployment operations could not bypass the intended business rules.

### 5.3 Rollback Testing

To verify rollback functionality, I created two release versions of the same application.

Version 1.0.0 was successfully deployed to production. Version 1.1.0 was subsequently deployed and marked as failed using a simulated production health-check failure.

I then tested whether the application could return to the previous successful release.

| Test Scenario | Expected Result | Observed Result |
|---|---|---|
| Select a rollback target from another environment | Request rejected | Passed |
| Select a previous successful production deployment | Rollback record created | Passed |
| Check rollback approval requirement | Production approval required | Passed |
| Approve and execute rollback | Rollback completed successfully | Passed |
| Inspect original failed deployment | Original record preserved | Passed |
| Inspect rollback history references | Source and target references preserved | Passed |
| Retrieve rollback activity | Activity record available | Passed |

The rollback workflow creates a new deployment record rather than modifying or deleting the previous deployment.

This preserves the history of the failed release and the recovery operation.

### 5.4 Dashboard and Activity History

During an initial controlled testing scenario, the dashboard returned the following statistics:

| Metric | Observed Value |
|---|---:|
| Total applications | 1 |
| Active applications | 1 |
| Total releases | 2 |
| Total deployments | 6 |
| Successful deployments | 5 |
| Failed deployments | 1 |
| Successful rollbacks | 1 |
| Pending approvals | 0 |
| Deployment success rate | 83.33% |

These values represent a specific testing snapshot. Additional records were created during subsequent frontend and workflow testing.

I also verified that the activity history endpoint returned recorded operations and supported filtering and pagination validation.

## 6. Automated Testing

After completing the initial manual workflows, I implemented automated backend tests using Node.js's built-in testing framework.

I chose this approach because it supported repeatable testing without requiring additional testing dependencies.

The automated tests are organized into three files:

- `backend/tests/model.test.js`
- `backend/tests/api.test.js`
- `backend/tests/deployment.test.js`

### 6.1 Model Validation Tests

The model test suite contains 14 tests covering the Application, Release, Deployment and ActivityLog models.

| Test Area | Coverage |
|---|---|
| Application | Valid data, missing name, invalid repository URL and invalid status |
| Release | Valid version, invalid version, required application reference and compound unique-index definition |
| Deployment | Valid environment, default status, invalid environment, invalid status and invalid approval status |
| ActivityLog | Valid activity data and invalid entity type |

During the initial execution, all 14 tests passed. However, Mongoose displayed warnings because the tests used the deprecated `validateSync()` method.

I updated the tests to use asynchronous `validate()` with appropriate assertion methods.

After the correction, all 14 tests passed again without the deprecation warnings.

This improvement made the test implementation more maintainable and compatible with future Mongoose versions.

### 6.2 Automated API Validation Tests

The API test suite contains 17 tests.

It starts an independent Express application on a temporary local port and sends HTTP requests using the Fetch API.

The tests verify:

- Root endpoint availability.
- Application health checks.
- Database readiness when disconnected.
- Unknown route handling.
- Invalid MongoDB identifiers.
- Missing required application fields.
- Invalid repository URLs.
- Invalid release versions.
- Invalid application filters.
- Invalid deployment environments.
- Invalid deployment status filters.
- Invalid approval decisions.
- Invalid deployment status updates.
- Invalid rollback target identifiers.
- Excessive pagination limits.
- Invalid page numbers.
- Malformed JSON requests.

All 17 tests passed successfully.

These tests intentionally avoid connecting to the existing MongoDB database. Their purpose is to verify API routing, validation and error handling without modifying application records.

### 6.3 Deployment Business-Rule Tests

The deployment service test suite contains 13 tests.

Database operations are mocked using Node.js testing utilities so that the deployment logic can be tested independently.

| Test Scenario | Result |
|---|---|
| Reject deployment creation for a missing application | Passed |
| Reject deployment creation for an archived application | Passed |
| Reject a release belonging to another application | Passed |
| Require pending approval for new production deployments | Passed |
| Reject invalid deployment status transitions | Passed |
| Reject production execution without approval | Passed |
| Reject production approval without successful staging | Passed |
| Reject approval for non-production deployments | Passed |
| Require a failure reason for failed deployments | Passed |
| Allow a valid development deployment transition | Passed |
| Reject conflicting deployment status modifications | Passed |
| Reject rollback targets from another environment | Passed |
| Create valid rollback records with preserved references | Passed |

All 13 tests passed successfully.

These tests helped verify the core business logic without relying on a live database connection.

## 7. Final Automated Test Results

After completing the individual test suites, I executed all tests together using:

```bash
npm test
```

The complete test suite was also executed again after the Code0 testing review.

| Test Suite | Total | Passed | Failed |
|---|---:|---:|---:|
| Model Validation | 14 | 14 | 0 |
| API Validation | 17 | 17 | 0 |
| Deployment Business Rules | 13 | 13 | 0 |
| **Total** | **44** | **44** | **0** |

Final independent execution results:

- Total tests: 44
- Passed: 44
- Failed: 0
- Cancelled: 0
- Skipped: 0
- Exit code: 0
- Execution time: approximately 3.31 seconds

The defined automated test scenarios achieved a 100% pass rate.

This does not imply 100% source-code coverage. Code coverage instrumentation was not included in the current testing setup.

## 8. Database Integration Verification

MongoDB Atlas was used as the application's persistent database.

During development, I encountered connectivity and authentication issues while configuring the database connection.

I resolved these issues by reviewing the network access configuration, database credentials and connection settings.

After establishing the connection, I verified:

- Successful backend connection to MongoDB.
- Database readiness endpoint responses.
- Application and release persistence.
- Deployment status updates.
- Production approval records.
- Failure-reason persistence.
- Rollback history references.
- Activity history retrieval.

The manual integration tests confirmed that the tested application workflows operated with the actual MongoDB database.

Automated database-backed integration tests remain a future improvement.

## 9. Frontend Testing

After connecting the React frontend to the backend, I inspected the main application pages and their interaction with the API.

The application includes:

- Overview dashboard.
- Applications.
- Releases.
- Deployments.
- Production approvals.
- Rollbacks.
- Activity history.

I checked whether these pages displayed application records and deployment information correctly.

I also inspected the frontend after resolving React linting issues to ensure that the affected pages continued to display data.

## 10. Static Code Analysis and Build Verification

During frontend development, ESLint identified three errors involving React state updates inside effects.

The affected components were Approvals, Deployments and Rollbacks.

After reviewing the issue and correcting the implementation, I reran the linting and build commands.

| Verification | Result |
|---|---|
| Backend JavaScript syntax verification | Passed |
| Frontend ESLint | Passed |
| ESLint exit code | 0 |
| Frontend production build | Passed |
| Build exit code | 0 |

The production build generated a JavaScript bundle of approximately 806.57 kB before gzip compression.

Vite reported a warning because the bundle exceeded its default chunk-size warning threshold.

The warning did not prevent successful compilation. Code splitting and bundle optimization are identified as future improvements.

## 11. Dependency Security Verification

I performed npm security audits for both the backend and frontend.

| Audit | Result |
|---|---|
| Backend production dependencies | 0 reported vulnerabilities |
| Backend complete dependency audit | 2 moderate vulnerabilities |
| Frontend dependencies | 0 reported vulnerabilities |

The two moderate vulnerabilities were associated with minimatch, a transitive dependency of Nodemon.

Nodemon is used during development and is not required by the production start command.

I attempted the standard non-forced audit fix. The remaining vulnerabilities required a forced dependency change according to npm's audit recommendation.

I decided not to apply a forced downgrade because it could introduce compatibility issues into the working development environment.

The remaining development dependency vulnerabilities are documented as a known limitation.

These results reflect the dependency audit performed during development and do not guarantee the absence of other security issues.

## 12. AI-Assisted Testing Review

After completing the automated tests, I used Code0 to independently review the testing strategy.

Code0 identified several useful areas for improvement, including:

- Automated database-backed integration tests.
- Additional successful production deployment tests.
- Complete automated rollback lifecycle testing.
- Activity-log metadata verification.
- Duplicate-key error handling.
- Real concurrent request testing.

I compared its findings with the existing implementation and identified a few inaccuracies.

For example, archived application deployment restrictions were already covered by an automated service test.

The review also did not fully account for the database-backed workflows that had been verified manually.

After evaluating the recommendations, I independently reran the complete test suite and confirmed that all 44 tests continued to pass.

Further details are available in the [AI-Assisted Development Report](../code0-evidence/CODE0_DEVELOPMENT_REPORT.md).

## 13. Known Testing Limitations

Although the tested workflows performed successfully, the current testing approach has limitations.

- Automated service tests use mocked database operations.
- Automated API tests focus primarily on routing and request validation.
- Database-backed integration testing was performed manually.
- Real simultaneous HTTP requests were not tested.
- Automated browser-based end-to-end testing was not implemented.
- Code coverage percentages were not measured.
- Load and performance testing were not performed.
- Authentication and role-based authorization are not implemented.
- Actual infrastructure deployment and rollback execution are outside the current project scope.
- Two moderate development dependency vulnerabilities remain documented.

These limitations are important when interpreting the test results.

## 14. Future Testing Improvements

If the application is developed further, I would prioritize:

1. Automated integration tests using an isolated MongoDB database.
2. Complete automated production approval and rollback workflows.
3. Automated frontend end-to-end testing.
4. Activity-log integrity and metadata verification.
5. Concurrent request and database consistency testing.
6. Authentication and authorization testing.
7. Code coverage measurement.
8. Performance and dependency security improvements.

## 15. Conclusion

The testing process helped me verify DeployFlow from multiple perspectives, including database persistence, API behavior, deployment business rules and frontend integration.

All 44 automated backend tests passed successfully. Manual testing also verified the core deployment, approval and rollback workflows using MongoDB Atlas.

The frontend passed ESLint verification and successfully completed its production build.

One of the main lessons from this project was that testing is not simply about demonstrating successful operations. It is equally important to verify that an application rejects invalid operations, preserves historical data and provides meaningful error responses.

The current results demonstrate a functional and tested assessment application while leaving room for additional integration testing, security improvements and production-oriented development.