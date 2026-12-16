# DeployFlow

### Software Deployment, Release & Rollback Management Platform

![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933)
![Express](https://img.shields.io/badge/API-Express.js-000000)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248)
![Tests](https://img.shields.io/badge/Tests-44%20Passed-brightgreen)
![Build](https://img.shields.io/badge/Build-Passed-brightgreen)

DeployFlow is a full-stack MERN application that provides a centralized interface for managing software applications, release versions, deployment environments, production approvals and rollback operations.

I developed this project as part of the Software Developer Intern technical assessment for Frigga Cloud Labs.

My goal was to build something beyond a conventional CRUD application by introducing practical software release-management workflows, backend business rules, deployment history and recovery mechanisms.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Application Workflow](#application-workflow)
- [API Reference](#api-reference)
- [Application Screenshots](#application-screenshots)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [AI-Assisted Development](#ai-assisted-development)
- [Technical Challenges](#technical-challenges)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)
- [Documentation](#documentation)
- [Developer](#developer)

## Problem Statement

Software applications often go through multiple releases across development, staging and production environments.

Without a structured deployment management process, it can become difficult to track which version was deployed, whether production requirements were satisfied, why a deployment failed and which previous release can be used for recovery.

DeployFlow addresses this problem by providing a single interface for managing these operations while enforcing deployment rules at the backend.

The application focuses on managing and simulating deployment workflows rather than executing actual infrastructure deployments.

## Key Features

### Overview Dashboard

- Consolidated application and deployment statistics.
- Deployment success-rate calculation.
- Environment-wise deployment distribution.
- Deployment status visualization.
- Pending production approval counts.
- Successful rollback statistics.
- Recent deployment activity.

### Application Management

- Register new software applications.
- Store application descriptions, technology stacks and repository URLs.
- View and update application information.
- Archive applications while preserving historical records.

### Release Management

- Create and maintain software release versions.
- Associate releases with registered applications.
- Record release notes and creator information.
- Prevent duplicate release versions within the same application.

### Deployment Management

- Create deployments for development, staging and production.
- Track pending, in-progress, successful, failed and cancelled deployments.
- Filter deployments by application, release, environment and status.
- Prevent invalid deployment status transitions.
- Require a failure reason when recording failed deployments.

### Production Approval

- Require approval before production execution.
- Verify successful staging for the selected release.
- Record approval and rejection decisions.
- Prevent unauthorized workflow transitions at the business-rule level.

### Rollback Management

- Select a previous successful deployment as a rollback target.
- Validate application, environment and release compatibility.
- Create rollback operations as new deployment records.
- Preserve the original deployment history.
- Apply production approval requirements to production rollbacks.

### Activity History

- Record important application operations.
- Track release creation and deployment status changes.
- Record approval decisions and rollback creation.
- Support filtering and pagination.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router |
| UI and Visualization | CSS, Lucide React, Recharts |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Database Modeling | Mongoose |
| Request Validation | express-validator |
| HTTP Security | Helmet, CORS |
| Logging | Morgan |
| Configuration | dotenv |
| Automated Testing | Node.js Test Runner |
| Code Quality | ESLint |
| Version Control | Git and GitHub |
| AI Development Assistance | Code0 |

## System Architecture

DeployFlow follows a modular client-server architecture.

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F -->|REST API Requests| B[Express Backend]
    B --> V[Request Validation]
    V --> C[Controllers]
    C --> S[Business Logic Services]
    C --> M[Mongoose Models]
    S --> M
    M --> DB[(MongoDB Atlas)]
    B -->|JSON Responses| F
```

The frontend handles user interaction and presentation, while the backend is responsible for validation, deployment business rules and database operations.

The backend is separated into routes, controllers, services, models and middleware to improve maintainability and make the core business logic easier to test.

The database consists of four main collections:

- Applications
- Releases
- Deployments
- Activity logs

For a detailed explanation of the database models, API design and deployment workflows, refer to the [System Architecture Documentation](docs/architecture/ARCHITECTURE.md).

## Project Structure

```text
deployflow-mern/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── docs/
│   ├── architecture/
│   ├── code0-evidence/
│   ├── screenshots/
│   └── testing/
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Before running the project, ensure that the following are available:

- Node.js 22.12 or later within the Node.js 22 release line.
- npm.
- Git.
- A MongoDB Atlas account or a compatible local MongoDB installation.
- A modern web browser.

The application was developed and tested using Node.js v22.15.0 and npm v10.9.2 on Windows.

### 1. Obtain the Project

Clone this GitHub repository using the URL available under the repository's Code button.

Alternatively, download the repository as a ZIP file and extract it.

Open the project directory in a terminal.

### 2. Install Backend Dependencies

From the project root:

```bash
cd backend
npm ci
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory using `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
```

Replace the MongoDB connection string with your own valid database connection URI.

When using MongoDB Atlas, ensure that your database user has the required permissions and your current IP address is permitted through the network access configuration.

Do not commit the `.env` file or database credentials to GitHub.

### 4. Start the Backend

From the backend directory:

```bash
npm run dev
```

Alternatively, start the backend without Nodemon:

```bash
npm start
```

The backend runs at:

http://localhost:5000

The following endpoints can be used to verify backend availability:

- http://localhost:5000/api/health
- http://localhost:5000/api/health/ready

The readiness endpoint verifies the MongoDB connection.

### 5. Install Frontend Dependencies

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
```

### 6. Start the Frontend

From the frontend directory:

```bash
npm run dev
```

Open the application at:

http://localhost:5173

Keep both the frontend and backend servers running while using the application.

### Windows PowerShell Note

If PowerShell prevents the execution of npm scripts because of its execution policy, use `npm.cmd` instead of `npm`.

For example:

```powershell
npm.cmd ci
npm.cmd run dev
```

This avoids the need to modify the system execution policy.

## Application Workflow

The following example demonstrates the main functionality of DeployFlow.

### Step 1 — Register an Application

Create a software application by providing its name, description, technology stack and optional repository URL.

### Step 2 — Create a Release

Create version `1.0.0` for the registered application and provide release notes.

### Step 3 — Deploy to Development

Create a development deployment.

Start the deployment and mark it as successful.

### Step 4 — Deploy to Staging

Create a staging deployment for the same release.

Start and complete the staging deployment successfully.

### Step 5 — Request Production Deployment

Create a production deployment.

The deployment remains pending until the approval requirements are satisfied.

### Step 6 — Approve and Complete Production Deployment

Approve the production deployment after successful staging.

Start the deployment and mark it as successful.

### Step 7 — Simulate a Failed Release

Create version `1.1.0`.

Complete its staging deployment and approve its production deployment.

Start the production deployment and mark it as failed with a valid failure reason.

### Step 8 — Perform a Rollback

Select the failed production deployment and choose the previous successful production deployment of version `1.0.0` as the rollback target.

Approve the new production rollback deployment and complete its lifecycle.

The original failed deployment remains available in the deployment history.

### Step 9 — Review Dashboard and Activity History

Inspect the dashboard statistics and activity records to verify the deployment and recovery operations.

## Deployment State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> InProgress
    Pending --> Cancelled
    InProgress --> Successful
    InProgress --> Failed
    InProgress --> Cancelled
    Successful --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

Production deployments have additional approval and staging requirements before they can enter the in-progress state.

Successful, failed and cancelled deployments are terminal states.

## API Reference

### Health and Readiness

| Method | Endpoint |
|---|---|
| GET | `/api/health` |
| GET | `/api/health/ready` |

### Applications

| Method | Endpoint |
|---|---|
| GET | `/api/applications` |
| GET | `/api/applications/:id` |
| POST | `/api/applications` |
| PUT | `/api/applications/:id` |
| DELETE | `/api/applications/:id` |

The DELETE endpoint archives an application instead of permanently deleting its historical records.

### Releases

| Method | Endpoint |
|---|---|
| GET | `/api/releases` |
| GET | `/api/releases/:id` |
| POST | `/api/releases` |

### Deployments

| Method | Endpoint |
|---|---|
| GET | `/api/deployments` |
| GET | `/api/deployments/:id` |
| POST | `/api/deployments` |
| PATCH | `/api/deployments/:id/approval` |
| PATCH | `/api/deployments/:id/status` |
| POST | `/api/deployments/:id/rollback` |

### Dashboard and Activity History

| Method | Endpoint |
|---|---|
| GET | `/api/dashboard` |
| GET | `/api/activities` |

Additional endpoint details and business rules are explained in the [Architecture Documentation](docs/architecture/ARCHITECTURE.md).

## Application Screenshots

### 1. Overview Dashboard

![DeployFlow Overview Dashboard](docs/screenshots/01A_Overview_Dashboard.png)

![DeployFlow Dashboard Analytics](docs/screenshots/01B_Overview_Dashboard.png)

### 2. Application Management

![Application Management](docs/screenshots/02_Application_Management.png)

### 3. Release Management

![Release Management](docs/screenshots/03_Release_Management.png)

### 4. Deployment Management

![Deployment Management](docs/screenshots/04_Deployment_Management.png)

### 5. Production Approvals

![Production Approvals](docs/screenshots/05_Production_Approvals.png)

### 6. Rollback Management

![Rollback Management](docs/screenshots/06_Rollback_Management.png)

### 7. Activity History

![Activity History](docs/screenshots/07_Activity_History.png)

## Testing and Quality Assurance

I used a combination of automated tests, manual API testing, database-backed workflow verification and frontend quality checks.

### Automated Backend Tests

| Test Suite | Total | Passed | Failed |
|---|---:|---:|---:|
| Model Validation | 14 | 14 | 0 |
| API Validation | 17 | 17 | 0 |
| Deployment Business Rules | 13 | 13 | 0 |
| **Total** | **44** | **44** | **0** |

All 44 automated tests passed successfully.

To execute the tests, run the following from the project root:

```bash
cd backend
npm test
```

The automated tests cover schema validation, request validation, error handling, deployment state transitions, production restrictions and rollback validation.

The automated service tests use mocked database operations. Manual integration testing was performed separately using MongoDB Atlas.

### Frontend Quality Checks

From the frontend directory:

```bash
npm run lint
npm run build
```

Both commands completed successfully with exit code 0 during final verification.

The production build reported a non-blocking JavaScript bundle-size warning.

### Dependency Security Checks

| Verification | Result |
|---|---|
| Backend production dependency audit | 0 reported vulnerabilities |
| Backend complete dependency audit | 2 moderate vulnerabilities |
| Frontend dependency audit | 0 reported vulnerabilities |

The remaining backend vulnerabilities are associated with a transitive dependency of Nodemon, which is used for development.

I retained the existing development dependency rather than applying a forced downgrade that could introduce compatibility issues.

For detailed test scenarios, results and limitations, refer to the [Testing Report](docs/testing/TESTING_REPORT.md).

## AI-Assisted Development

Code0 was used during four practical development activities.

| Activity | Purpose |
|---|---|
| Architecture Analysis | Review backend structure and error handling |
| API Development | Evaluate database models and deployment business rules |
| Frontend Debugging | Investigate React linting errors |
| Testing Review | Evaluate automated test coverage and identify limitations |

I reviewed Code0's recommendations before applying them.

Some recommendations were accepted, while others were refined or rejected after checking the framework behavior and application requirements.

For example, I rejected unsuitable React effect corrections and unnecessary database uniqueness constraints. I also independently verified the automated test results after reviewing Code0's testing recommendations.

The experience helped me understand how AI-assisted development can support engineering decisions without replacing independent technical judgment.

The complete experience is documented in the [AI-Assisted Development Report](docs/code0-evidence/CODE0_DEVELOPMENT_REPORT.md).

## Technical Challenges

### MongoDB Connectivity

During database integration, I encountered network access and authentication issues with MongoDB Atlas.

I resolved these issues by reviewing the network configuration, database credentials and connection settings. The database readiness endpoint helped confirm when the connection was established successfully.

### Deployment State Management

Implementing deployment status transitions required careful consideration of which operations should be permitted.

I used a controlled state machine to prevent completed deployments from returning to active states.

### Production Approval Restrictions

I wanted production approval requirements to be enforced by the backend rather than only through frontend controls.

The deployment service checks approval status, application availability and successful staging before allowing production execution.

### Rollback History Preservation

Instead of modifying an existing deployment during rollback, I designed the rollback operation to create a new deployment record.

This preserves the failed deployment and its relationship with the previous successful release.

### React Linting Issues

Frontend linting identified issues related to state updates inside React effects.

After evaluating the proposed corrections, I resolved the errors and verified the implementation using ESLint, the production build and runtime inspection.

## Known Limitations

DeployFlow is a functional assessment application and is not intended to be presented as a production-ready deployment orchestration system.

- Actual infrastructure deployments are not executed.
- External CI/CD platforms are not integrated.
- Authentication and role-based authorization are not implemented.
- Approval identities are recorded as application-level data.
- Deployment updates and activity logging are not transactional.
- Automated database-backed integration tests are not implemented.
- Real concurrent HTTP requests and load testing have not been performed.
- Frontend bundle optimization remains a future improvement.
- Two moderate development dependency vulnerabilities remain documented.

These limitations define the current project scope and identify areas where the application can be extended.

## Future Enhancements

- User authentication and role-based access control.
- GitHub Actions and other CI/CD integrations.
- Actual deployment execution through external infrastructure.
- Automated deployment health monitoring.
- Approval notifications.
- Database transaction support.
- Automated database integration and browser-based testing.
- Improved deployment analytics.
- Frontend performance optimization.
- Production-grade security and monitoring.

## Documentation

| Document | Description |
|---|---|
| [System Architecture](docs/architecture/ARCHITECTURE.md) | Architecture, database models, API design and deployment workflows |
| [Testing Report](docs/testing/TESTING_REPORT.md) | Automated tests, manual verification, security audits and limitations |
| [AI-Assisted Development Report](docs/code0-evidence/CODE0_DEVELOPMENT_REPORT.md) | Code0 activities, recommendations, independent decisions and verification |
| [Application Screenshots](docs/screenshots/) | Visual demonstration of the application |

## Developer

**Gagana P**

Developed as part of the Software Developer Intern technical assessment for Frigga Cloud Labs.

This project reflects my practical experience with full-stack development, REST API design, database modeling, deployment workflow management, debugging, automated testing and responsible AI-assisted development.

---

## Development and Testing Evidence

The following directories contain practical evidence collected throughout the development and testing of DeployFlow.

| Evidence Category | Documentation |
|---|---|
| Environment Setup | [View Evidence](docs/development-evidence/01_Environment_Setup) |
| Backend Development | [View Evidence](docs/development-evidence/02_Backend_Development) |
| MongoDB Integration | [View Evidence](docs/development-evidence/03_Database_Integration) |
| Frontend Development | [View Evidence](docs/development-evidence/04_Frontend_Development) |
| API and Automated Testing | [View Evidence](docs/testing/API_Testing) |
| End-to-End Workflow Testing | [View Evidence](docs/testing/Workflow_Testing) |
| Code0 Development Activities | [View Evidence](docs/code0-evidence) |
| Final Application Screenshots | [View Screenshots](docs/screenshots) |

The evidence documents application implementation, API validation, database connectivity, production approval workflows, deployment status transitions, rollback management, automated testing and independent verification.
