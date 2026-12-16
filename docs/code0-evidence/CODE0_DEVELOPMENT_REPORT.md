# AI-Assisted Development Report

## DeployFlow — Software Deployment, Release & Rollback Management Platform

**Developer:** Gagana P  
**Assessment:** Software Developer Intern — Frigga Cloud Labs  
**AI Tool Used:** Code0 — VS Code Extension  
**Technology Stack:** MongoDB, Express.js, React.js and Node.js

---

## 1. Introduction

While developing DeployFlow, I used Code0 to help me understand the project structure, review my implementation, identify potential issues and improve the overall quality of the application.

My intention was not simply to generate code using AI. I wanted to understand how the different parts of the application worked together and whether the suggested solutions were suitable for my project.

Throughout development, I reviewed the recommendations provided by Code0, tested them independently and made changes wherever necessary. Some suggestions were useful immediately, while others needed further clarification or correction.

I completed four practical activities using Code0.

| Activity | Area of Development | Purpose |
|---|---|---|
| 01 | Architecture Analysis | Understanding and improving the backend structure |
| 02 | API Development | Reviewing database models and deployment business rules |
| 04 | Frontend Debugging | Identifying and resolving React linting issues |
| 05 | Testing and Quality Assurance | Reviewing test coverage and identifying gaps |

## 2. Activity 01 — Understanding the Application Architecture

### Why I Used Code0

During the initial stages of development, I wanted to make sure that the backend was organized properly before adding more features.

Since DeployFlow involves multiple modules, including applications, releases, deployments and activity history, maintaining a clear project structure was important.

I asked Code0 to examine the workspace, explain the responsibilities of different backend files and identify areas where the architecture could be improved.

### What Code0 Suggested

Code0 helped me review the relationship between routes, controllers, services, middleware and database models.

Some of its useful recommendations included:

- Separating application health checks from database readiness checks.
- Improving centralized error handling.
- Maintaining consistent API responses.
- Improving error logging.
- Keeping business logic separate from route definitions.

These suggestions helped me establish a clearer backend structure before implementing the main features.

### How I Evaluated the Suggestions

Not every recommendation was appropriate for my project.

For example, Code0 suggested additional asynchronous error-handling wrappers and raised concerns about Express 5. After reviewing the framework behavior, I understood that Express 5 already forwards rejected promises from asynchronous route handlers to error-handling middleware.

I also decided to retain dependencies that appeared unused at that stage because they were required for the upcoming database integration and request validation.

### What I Implemented and Verified

The backend was organized into separate modules with dedicated routes, controllers, services and models.

I implemented separate health and readiness endpoints and improved the centralized error-handling mechanism.

I independently verified that:

- The health endpoint returned HTTP 200.
- The readiness endpoint correctly reported MongoDB connectivity.
- Invalid API routes returned HTTP 404 with a controlled error response.

### What I Learned

This activity helped me understand why a well-organized backend matters as an application grows. It also showed me that AI recommendations should be evaluated against the actual framework version and project requirements before implementation.

## 3. Activity 02 — API Development and Deployment Business Logic

### Why I Used Code0

The deployment engine is the most important part of DeployFlow. Unlike a basic CRUD application, it needs to enforce specific rules when creating deployments, approving production releases and performing rollbacks.

Before implementing these workflows, I used Code0 to review the database models and identify potential problems in the API design.

### What Code0 Helped Me With

Code0 reviewed the Application, Release, Deployment and ActivityLog models and suggested improvements related to:

- Validating application and release relationships.
- Preventing duplicate release versions.
- Controlling deployment status transitions.
- Enforcing production approval requirements.
- Requiring successful staging before production execution.
- Recording failure reasons.
- Preserving deployment history during rollback.
- Maintaining activity logs.
- Handling conflicting deployment status updates.

These recommendations helped me think through different scenarios, particularly cases where users might attempt operations in the wrong order.

### Decisions I Made Independently

Some of the initial database recommendations were unnecessarily restrictive.

For example, applying uniqueness constraints to deployment status combinations or activity-log entities could prevent the application from maintaining multiple legitimate historical records.

I decided to keep release uniqueness based on the application and version combination.

I also refined the rollback requirements. A rollback should not overwrite the original deployment record. Instead, it should create a new deployment using a previously successful release from the same application and environment.

This approach preserves the original deployment history and makes it easier to understand what happened during a release failure.

### Deployment Lifecycle

The following status transitions were implemented:

| Current Status | Allowed Next Status |
|---|---|
| Pending | In Progress, Cancelled |
| In Progress | Successful, Failed, Cancelled |
| Successful | None |
| Failed | None |
| Cancelled | None |

Production deployments require both successful staging and recorded approval before execution.

Failed deployments must include a failure reason. Rollback operations create new deployment records with references to the original deployment and the selected rollback target.

### How I Verified the Implementation

I manually tested the APIs using PowerShell and verified the responses against the expected business rules.

The scenarios included:

- Creating applications and releases.
- Attempting to create duplicate release versions.
- Executing development and staging deployments.
- Attempting production execution without approval.
- Attempting production approval without successful staging.
- Attempting invalid deployment status transitions.
- Recording a failed deployment without a failure reason.
- Selecting an invalid rollback target.
- Completing a valid production rollback.
- Checking whether deployment history was preserved.

The results confirmed that the tested workflows behaved as intended.

### What I Learned

This was one of the most valuable activities because it helped me understand the difference between implementing an API and implementing an API that correctly enforces business requirements.

I also learned that database constraints need to be designed carefully. A technically valid constraint can still be unsuitable for the way an application is expected to behave.

## 4. Activity 04 — Frontend Debugging

### Problem I Encountered

After integrating the frontend with the backend, I ran ESLint to check the quality of the React implementation.

The linting process reported three errors related to the `react-hooks/set-state-in-effect` rule.

The affected files were:

- `Approvals.jsx`
- `Deployments.jsx`
- `Rollbacks.jsx`

The issue was related to how data-loading functions were being called inside React effects.

Although the application was functioning, I wanted to resolve these errors properly rather than ignore or disable the linting rule.

### How I Used Code0

I asked Code0 to inspect the affected components, explain the cause of the errors and suggest a solution that would preserve the existing application behavior.

The initial recommendation involved using a React reference to store the data-loading function.

After reviewing this approach, I decided not to use it because it did not properly address the underlying synchronous state-update problem.

I requested a refined solution. However, the revised recommendation also had a potential issue because its asynchronous cleanup approach could return a Promise instead of a valid React effect cleanup function.

I therefore did not adopt either recommendation directly.

### Final Resolution

The correction was applied independently while keeping the existing functionality intact and without suppressing the ESLint rule.

I then reran the linting and production build commands.

| Verification | Result |
|---|---|
| Frontend ESLint | Passed |
| ESLint exit code | 0 |
| Production build | Passed |
| Build exit code | 0 |
| Approvals page runtime inspection | Completed |
| Deployments page runtime inspection | Completed |
| Rollbacks page runtime inspection | Completed |

I also inspected the affected pages in the browser to check whether they continued to display application data correctly.

The production build generated a warning about JavaScript bundle size, but the build itself completed successfully. Bundle optimization remains a possible future improvement.

### What I Learned

This activity made me more careful about accepting AI-generated debugging solutions.

A suggested fix may appear correct at first but can introduce another problem if the underlying framework behavior is not understood.

Running ESLint, building the application and inspecting the affected pages helped me verify the correction instead of relying only on the explanation provided by Code0.

## 5. Activity 05 — Testing and Quality Assurance

### Why I Used Code0

Once the main application workflows were implemented and manually tested, I added automated backend tests using Node.js's built-in testing framework.

After successfully executing all 44 tests, I wanted a separate review of the testing strategy to understand which scenarios were covered and which areas still needed improvement.

I asked Code0 to inspect the test files, deployment service, validation routes and error-handling implementation.

### What Code0 Identified

The review identified coverage across three main areas:

- Model validation.
- API request validation and error handling.
- Deployment business rules.

Code0 also highlighted that mocked database operations cannot fully verify real MongoDB persistence, database constraints or concurrent requests.

This was a useful observation because passing unit tests does not necessarily mean that every possible application scenario has been tested.

### My Independent Evaluation

Most of the findings matched the existing implementation, but I noticed a few inaccuracies.

Code0 suggested that archived application deployment restrictions were not tested. However, an existing automated test already verifies that deployment creation is rejected for archived applications.

It also referred to `Deployment.create` when discussing the compound release uniqueness index. The uniqueness constraint actually belongs to the Release model.

Another important distinction was that successful production deployment and complete rollback execution had already been verified manually, even though those workflows were not fully covered by automated integration tests.

I accepted the valid observations and retained the remaining recommendations as future improvements.

### Final Automated Test Results

| Test Category | Total | Passed | Failed |
|---|---:|---:|---:|
| Model Validation | 14 | 14 | 0 |
| API Validation | 17 | 17 | 0 |
| Deployment Business Rules | 13 | 13 | 0 |
| **Total** | **44** | **44** | **0** |

After reviewing Code0's findings, I independently executed the complete test suite again.

The final execution produced the following results:

- Total tests: 44
- Passed: 44
- Failed: 0
- Skipped: 0
- Exit code: 0
- Execution time: approximately 3.31 seconds

### Areas for Future Improvement

Although the existing tests passed, there are several areas where the testing strategy could be expanded:

- Automated integration tests using an isolated MongoDB database.
- Additional successful production deployment and rollback lifecycle tests.
- Verification of activity-log metadata.
- Database-level duplicate-key error testing.
- Testing simultaneous HTTP requests.
- Authentication and role-based authorization testing.

I decided to document these improvements rather than claim that the existing test suite provides complete coverage.

### What I Learned

This activity helped me understand the importance of combining different testing approaches.

Model tests verify data validation, API tests verify request handling, and service tests verify business logic. Manual integration testing provides additional confidence that the application works with a real database.

Each testing approach serves a different purpose, and none of them alone guarantees complete application reliability.

## 6. Overall Experience with Code0

| Area | How Code0 Helped | How I Evaluated Its Contribution |
|---|---|---|
| Architecture | Explained the backend structure and suggested improvements | Reviewed framework behavior and verified API responses |
| API Development | Suggested validation rules and deployment workflows | Refined requirements and manually tested business rules |
| Debugging | Identified potential causes of React linting errors | Rejected unsuitable fixes and verified the final correction |
| Testing | Reviewed automated test coverage and identified gaps | Compared findings with existing tests and independently reran the suite |

Code0 was particularly useful when I needed to examine multiple files and understand how different parts of the application were connected.

However, I also encountered situations where its recommendations were incomplete, unnecessarily restrictive or technically unsuitable.

Rather than treating those suggestions as final answers, I used them as a starting point for further investigation.

## 7. Current Application Limitations

DeployFlow was developed as a functional software development assessment project.

The application manages and simulates deployment workflows, but it does not execute actual deployments on cloud infrastructure or integrate with external CI/CD pipelines.

Production approval is enforced through application-level business rules. The recorded approval identities are not backed by an authenticated role-based access control system.

The automated deployment service tests use mocked database operations. Actual database-backed workflows were verified separately through manual testing.

These limitations represent opportunities for future development rather than features that are currently implemented.

## 8. Conclusion

Developing DeployFlow gave me practical experience in building a full-stack MERN application that involves more than basic CRUD operations.

I worked with database relationships, REST APIs, deployment state management, production approval restrictions, rollback workflows, frontend integration and automated testing.

Using Code0 throughout the development process helped me explore different implementation approaches and identify areas for improvement. At the same time, reviewing its recommendations taught me the importance of independent verification and understanding the reasoning behind technical decisions.

The final application successfully passed all 44 automated backend tests, along with manual workflow verification, frontend linting and production build checks.

The most important takeaway from this experience was that AI can be a useful development assistant, but the responsibility for understanding, evaluating and verifying the implementation remains with the developer.

## Supporting Evidence

The following screenshots document selected Code0 interactions, technical recommendations and independent verification performed during development.

| Activity | Supporting Evidence |
|---|---|
| Architecture Analysis | [View Activity 01](Activity_01_Architecture/) |
| API Development | [View Activity 02](Activity_02_API_Development/) |
| Frontend Debugging | [View Activity 04](Activity_04_Debugging/) |
| Testing and Quality Assurance | [View Activity 05](Activity_05_Testing/) |

Representative screenshots have been included to demonstrate the development process without unnecessarily duplicating evidence.

The screenshots complement the technical explanations and independently verified results described in this report.