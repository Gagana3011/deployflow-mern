# System Architecture and Technical Design

## DeployFlow — Software Deployment, Release & Rollback Management Platform

**Developer:** Gagana P  
**Assessment:** Software Developer Intern — Frigga Cloud Labs  
**Architecture:** Modular Full-Stack Web Application  
**Technology Stack:** MongoDB, Express.js, React.js and Node.js

---

## 1. Introduction

DeployFlow is a web-based application designed to manage software releases, deployment workflows, production approvals and rollback operations from a centralized interface.

The idea behind the project was to address a common challenge in software development: maintaining visibility and control over different application versions as they move through development, staging and production environments.

Instead of building only a basic CRUD application, I wanted to implement a system that follows meaningful deployment rules, prevents invalid operations and maintains historical records.

The application simulates deployment management workflows rather than executing actual infrastructure deployments.

## 2. Architectural Approach

I chose the MERN stack because it provides a consistent JavaScript-based development environment across the frontend and backend while supporting flexible document-based data storage.

The application follows a client-server architecture with a modular backend.

The frontend handles user interaction and data presentation. The backend handles request validation, business logic, database operations and error handling.

MongoDB stores application records, release versions, deployment history and activity logs.

## 3. High-Level System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F -->|HTTP Requests via Axios| A[Express REST API]
    A --> M[Validation and Middleware]
    M --> C[Controllers]
    C --> S[Deployment and Activity Services]
    C --> D[Mongoose Models]
    S --> D
    D --> DB[(MongoDB Atlas)]
    A --> E[Centralized Error Handler]
    A -->|JSON Responses| F
```

The frontend communicates with the backend through REST APIs.

Requests are validated before reaching the main business logic. The backend interacts with MongoDB through Mongoose and returns structured JSON responses to the frontend.

This separation allows the interface, business rules and database operations to be maintained independently.

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface and component management |
| Build Tool | Vite | Development server and production build |
| Navigation | React Router | Client-side page navigation |
| HTTP Client | Axios | Communication with backend APIs |
| Visualization | Recharts | Dashboard charts |
| Icons | Lucide React | Interface icons |
| Styling | CSS | Responsive interface styling |
| Backend | Node.js | JavaScript runtime |
| API Framework | Express.js | REST API implementation |
| Database | MongoDB Atlas | Persistent data storage |
| ODM | Mongoose | Schema definitions and database operations |
| Validation | express-validator | Incoming request validation |
| HTTP Security | Helmet | Security-related HTTP headers |
| Cross-Origin Access | CORS | Frontend and backend communication |
| Request Logging | Morgan | HTTP request logging |
| Configuration | dotenv | Environment variable management |
| Testing | Node.js Test Runner | Automated backend testing |
| Version Control | Git and GitHub | Source-code management |
| AI Development Tool | Code0 | Architecture review, debugging and testing assistance |

## 5. Frontend Architecture

The frontend is organized around individual application modules.

Each page is responsible for presenting a particular aspect of the deployment management workflow.

| Page | Responsibility |
|---|---|
| Overview | Deployment statistics, status distribution and recent deployments |
| Applications | Application registration, editing and archival |
| Releases | Software release creation and version history |
| Deployments | Deployment creation, filtering and status management |
| Approvals | Production approval and rejection |
| Rollbacks | Selection of previous successful deployments and rollback creation |
| Activity History | Historical records of application operations |

The frontend communicates with the backend using a shared API communication layer.

This reduces repeated HTTP request configuration and makes it easier to maintain the connection between frontend components and backend endpoints.

The interface includes loading states, error handling and feedback for application operations.

## 6. Backend Architecture

The backend is divided into modules based on their responsibilities.

```text
backend/
├── config/
│   └── db.js
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── tests/
├── utils/
├── app.js
├── server.js
├── package.json
└── .env.example
```

### 6.1 Configuration Layer

The configuration layer manages the MongoDB connection.

Database connection information is obtained through environment variables rather than being hardcoded into the source code.

The backend establishes the database connection before starting the HTTP server.

### 6.2 Routes

Routes define the available API endpoints and connect incoming requests to the appropriate controllers.

Request validation and MongoDB identifier validation are applied where necessary.

### 6.3 Controllers

Controllers handle HTTP requests and responses.

They retrieve request parameters, invoke the appropriate database operations or service functions and return structured responses.

### 6.4 Services

The service layer contains the more complex business logic.

The deployment service manages:

- Deployment creation.
- Status-transition validation.
- Production approval and rejection.
- Successful staging requirements.
- Failure-reason validation.
- Rollback eligibility.
- Conditional deployment updates.

The activity service records important application operations.

Separating deployment logic from HTTP controllers makes the business rules easier to understand and test independently.

### 6.5 Models

Mongoose models define the structure of the stored data, including required fields, allowed values, references, indexes and default values.

### 6.6 Middleware

Middleware handles common request-processing requirements, including:

- Request validation.
- MongoDB ObjectId validation.
- JSON request parsing.
- Cross-origin configuration.
- Security-related HTTP headers.
- Request logging.
- Centralized error handling.

### 6.7 Application and Server Separation

The Express application is defined in `app.js`, while database connection and server startup are handled in `server.js`.

This separation allows automated API tests to start an independent Express server without connecting to the existing MongoDB database.

## 7. Database Design

DeployFlow uses four main MongoDB collections.

```mermaid
erDiagram
    APPLICATION ||--o{ RELEASE : contains
    APPLICATION ||--o{ DEPLOYMENT : owns
    RELEASE ||--o{ DEPLOYMENT : deployed_as
    DEPLOYMENT o|--o{ DEPLOYMENT : rollback_source
    DEPLOYMENT o|--o{ DEPLOYMENT : rollback_target
```

ActivityLog records reference applications, releases or deployments through an entity identifier and entity type.

### 7.1 Application Model

The Application model represents a software application registered in DeployFlow.

| Field | Purpose |
|---|---|
| name | Unique application name |
| description | Application description |
| repositoryUrl | Optional source-code repository URL |
| technology | Application technology stack |
| status | Active or archived |
| createdAt | Record creation time |
| updatedAt | Last modification time |

Applications are archived instead of being permanently deleted. This allows existing release and deployment history to remain available.

### 7.2 Release Model

The Release model represents a version of an application.

| Field | Purpose |
|---|---|
| application | Reference to the associated application |
| version | Release version in X.Y.Z format |
| releaseNotes | Description of release changes |
| createdBy | Recorded release creator |
| createdAt | Release creation time |
| updatedAt | Last modification time |

A compound unique index on application and version prevents duplicate release versions within the same application.

Different applications may use the same version number.

### 7.3 Deployment Model

The Deployment model represents a deployment operation in a particular environment.

| Field | Purpose |
|---|---|
| application | Associated application |
| release | Associated release |
| environment | Development, staging or production |
| status | Current deployment state |
| approvalStatus | Production approval state |
| approvedBy | Recorded approval identity |
| approvedAt | Approval timestamp |
| deployedBy | Recorded deployment identity |
| failureReason | Explanation of deployment failure |
| isRollback | Identifies rollback deployments |
| rollbackOf | Reference to the original deployment |
| rollbackTarget | Reference to the previous successful deployment |
| startedAt | Deployment start time |
| completedAt | Deployment completion time |
| createdAt | Record creation time |
| updatedAt | Last modification time |

The model supports both regular deployments and rollback deployments.

### 7.4 ActivityLog Model

The ActivityLog model maintains a history of important application operations.

| Field | Purpose |
|---|---|
| action | Type of operation performed |
| entityType | Application, Release or Deployment |
| entityId | Identifier of the affected record |
| description | Human-readable operation description |
| performedBy | Recorded actor identity |
| metadata | Additional operation information |
| createdAt | Activity creation time |
| updatedAt | Last modification time |

Activity records provide visibility into operations such as application creation, release creation, production approval, deployment status changes and rollback creation.

These records provide application-level traceability, but they are not a tamper-proof audit system.

## 8. Deployment Lifecycle

One of the main design decisions was to implement deployment status management as a controlled state machine.

A deployment cannot move freely between arbitrary states.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> InProgress : Start deployment
    Pending --> Cancelled : Cancel
    InProgress --> Successful : Complete
    InProgress --> Failed : Record failure
    InProgress --> Cancelled : Cancel
    Successful --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

| Current Status | Allowed Next Status |
|---|---|
| Pending | In Progress, Cancelled |
| In Progress | Successful, Failed, Cancelled |
| Successful | None |
| Failed | None |
| Cancelled | None |

Successful, failed and cancelled deployments are treated as terminal states.

For example, a successful deployment cannot be restarted by changing its status back to in-progress. A new deployment record must be created for another deployment operation.

## 9. Production Approval Workflow

Production deployments require additional validation compared with development and staging deployments.

A production deployment can be created before staging is completed, but it cannot be approved or started until the relevant conditions are satisfied.

```mermaid
flowchart TD
    A[Create Production Deployment] --> B[Pending Approval]
    B --> C{Approval Decision}
    C -->|Reject| D[Cancelled Deployment]
    C -->|Approve| E{Successful Staging Exists?}
    E -->|No| F[Reject Approval Request]
    F --> B
    E -->|Yes| G[Record Approval]
    G --> H{Application Active and Staging Successful?}
    H -->|No| I[Block Execution]
    H -->|Yes| J[Start Production Deployment]
    J --> K{Deployment Outcome}
    K -->|Success| L[Successful]
    K -->|Failure with Reason| M[Failed]
    K -->|Cancel| D
```

The backend checks these conditions rather than relying solely on frontend restrictions.

This prevents users from bypassing the workflow simply by sending requests directly to the API.

Approval identities are currently recorded as text values. They do not represent authenticated user accounts or verified organizational roles.

## 10. Rollback Architecture

Rollback functionality was designed to preserve deployment history.

Consider the following example:

| Release | Environment | Result |
|---|---|---|
| 1.0.0 | Production | Successful |
| 1.1.0 | Production | Failed |
| 1.0.0 | Production | New rollback deployment |

When version 1.1.0 fails, the user can select the previous successful deployment of version 1.0.0 as the rollback target.

The application creates a new deployment record instead of overwriting either existing record.

```mermaid
flowchart TD
    A[Select Completed Deployment] --> B[Select Previous Deployment]
    B --> C{Valid Rollback Target?}
    C -->|No| D[Reject Rollback Request]
    C -->|Yes| E[Create New Rollback Deployment]
    E --> F[Preserve Source and Target References]
    F --> G{Production Environment?}
    G -->|Yes| H[Require Approval and Successful Staging]
    G -->|No| I[Ready for Normal Deployment Lifecycle]
    H --> I
    I --> J[Execute Simulated Rollback]
    J --> K[Record Outcome and Activity]
```

The rollback service validates that:

- The source deployment is successful or failed.
- The source and target are different records.
- Both deployments belong to the same application.
- Both deployments belong to the same environment.
- The target deployment was successful.
- The target represents a different release.
- The target completed before the source deployment.
- The application remains active.

Production rollback deployments follow the same approval and staging requirements as other production deployments.

This design maintains a clear history of the original release, the failure and the recovery operation.

## 11. REST API Design

The backend exposes REST endpoints organized by application module.

### 11.1 Health and Readiness

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API welcome response |
| GET | `/api/health` | Application health check |
| GET | `/api/health/ready` | Database readiness check |

### 11.2 Applications

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications` | Retrieve applications |
| GET | `/api/applications/:id` | Retrieve application details |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Archive an application |

### 11.3 Releases

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/releases` | Retrieve releases |
| GET | `/api/releases/:id` | Retrieve release details |
| POST | `/api/releases` | Create a release |

The release listing endpoint supports filtering by application.

### 11.4 Deployments

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/deployments` | Retrieve and filter deployments |
| GET | `/api/deployments/:id` | Retrieve deployment details |
| POST | `/api/deployments` | Create a deployment |
| PATCH | `/api/deployments/:id/approval` | Approve or reject production deployment |
| PATCH | `/api/deployments/:id/status` | Update deployment status |
| POST | `/api/deployments/:id/rollback` | Create a rollback deployment |

Deployment filters include application, release, environment, status and approval status.

### 11.5 Dashboard and Activity History

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Retrieve dashboard statistics |
| GET | `/api/activities` | Retrieve filtered and paginated activity history |

## 12. Request Processing Flow

The following example illustrates how a deployment status update is processed.

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant R as Express API
    participant S as Deployment Service
    participant DB as MongoDB

    U->>F: Request status update
    F->>R: PATCH deployment status
    R->>R: Validate ID and request body
    R->>S: Invoke status update
    S->>DB: Retrieve deployment
    DB-->>S: Current deployment record
    S->>S: Validate transition and business rules

    alt Valid operation
        S->>DB: Conditional status update
        DB-->>S: Updated deployment
        S->>DB: Create activity record
        S-->>R: Updated deployment
        R-->>F: Success response
        F-->>U: Display updated status
    else Invalid operation
        S-->>R: Application error
        R-->>F: Controlled error response
        F-->>U: Display error message
    end
```

This flow keeps the frontend responsible for presentation while the backend remains responsible for enforcing deployment rules.

## 13. Validation and Error Handling

Validation is performed at multiple levels.

Incoming API requests are checked using express-validator. MongoDB identifiers are validated before database operations. Mongoose schemas provide an additional layer of data validation.

Business-specific restrictions are enforced through controllers and service functions.

The centralized error handler converts application errors into consistent HTTP responses.

| HTTP Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Record created successfully |
| 400 | Invalid request or input |
| 404 | Requested resource not found |
| 409 | Business-rule conflict or duplicate record |
| 500 | Internal server error |
| 503 | Database readiness unavailable |

Unexpected server errors return a generic message rather than exposing internal implementation details.

## 14. Dashboard Design

The dashboard provides a consolidated view of the application's deployment activity.

The backend calculates:

- Total and active applications.
- Archived applications.
- Total releases.
- Total deployments.
- Successful and failed deployments.
- Pending production approvals.
- Successful rollbacks.
- Deployment counts by environment.
- Deployment counts by status.
- Recent deployment records.

The deployment success rate is calculated using completed successful and failed deployments.

```text
Success Rate =
Successful Deployments / (Successful + Failed Deployments) × 100
```

Pending, in-progress and cancelled deployments are excluded from this calculation.

When there are no successful or failed deployments, the success rate is returned as zero.

The frontend presents these statistics using summary cards, charts and deployment history.

## 15. Data Integrity and Concurrency

Several design decisions were made to reduce inconsistent application data.

- Release versions are unique within each application.
- Archived applications cannot be used for new releases or deployments.
- Releases must belong to the selected application.
- Invalid deployment status transitions are rejected.
- Production approval and staging requirements are checked by the backend.
- Rollbacks preserve references to existing deployment records.
- Deployment status updates use conditional database queries to detect conflicting modifications.

Conditional updates reduce the risk of conflicting changes to the same deployment record.

However, the current implementation does not provide complete distributed concurrency control or database transactions across deployment updates and activity-log creation.

These are important areas for future production-oriented development.

## 16. Security and Configuration

The application includes several basic security and configuration practices:

- Environment variables for database connection information.
- Exclusion of sensitive environment files from Git.
- Request-body validation.
- MongoDB identifier validation.
- Helmet security headers.
- Configured CORS origin.
- JSON request-size limits.
- Controlled error responses.

These measures improve the development application's reliability and basic security.

However, authentication, role-based authorization, rate limiting and production-grade secret management are outside the current implementation scope.

CORS configuration should not be considered a substitute for authentication or authorization.

## 17. Testing Architecture

The automated testing approach was designed around three independent test suites.

```mermaid
flowchart TD
    A[Node.js Test Runner] --> B[Model Validation Tests]
    A --> C[API Validation Tests]
    A --> D[Deployment Service Tests]
    B --> E[Mongoose Schema Validation]
    C --> F[Temporary Express Server]
    D --> G[Mocked Database Operations]
```

| Test Suite | Tests | Passed |
|---|---:|---:|
| Model Validation | 14 | 14 |
| API Validation | 17 | 17 |
| Deployment Business Rules | 13 | 13 |
| **Total** | **44** | **44** |

Manual integration testing was performed separately using the connected MongoDB Atlas database.

This approach allowed me to test validation and business rules repeatedly without modifying the existing database records during automated execution.

Further details are available in the [Testing Report](../testing/TESTING_REPORT.md).

## 18. Design Decisions and Trade-offs

| Design Decision | Reason |
|---|---|
| Modular backend architecture | Improves maintainability and separation of responsibilities |
| MongoDB document storage | Supports flexible application records and metadata |
| Application archival | Preserves release and deployment history |
| Separate release and deployment models | Allows a release to be deployed multiple times |
| Controlled deployment state machine | Prevents invalid lifecycle transitions |
| Production approval gate | Introduces realistic release-management restrictions |
| Rollback as a new deployment | Preserves historical traceability |
| Node.js built-in testing framework | Avoids unnecessary testing dependencies |
| Simulated deployment execution | Keeps the project achievable without external infrastructure |

These decisions were made to balance functional requirements, implementation complexity and the scope of the assessment.

## 19. Current Limitations

DeployFlow is a functional assessment application rather than a complete production deployment orchestration system.

Its current limitations include:

- Deployment and rollback execution are simulated.
- External CI/CD platforms are not integrated.
- Authentication and role-based access control are not implemented.
- Approval identities are not independently authenticated.
- Activity logging and deployment updates are not transactional.
- Automated database-backed integration tests are not implemented.
- Real concurrent HTTP requests have not been tested.
- Frontend bundle optimization remains a future improvement.
- Two moderate vulnerabilities remain in a development-only dependency chain.

These limitations are documented to distinguish implemented functionality from possible future enhancements.

## 20. Future Enhancements

If I continue developing DeployFlow, I would prioritize:

1. User authentication and role-based authorization.
2. Integration with GitHub Actions or other CI/CD platforms.
3. Actual deployment execution through external infrastructure providers.
4. Automated health checks and deployment failure detection.
5. Database transactions for deployment and activity-log consistency.
6. Automated database integration and browser-based testing.
7. Deployment notifications and approval reminders.
8. Improved dashboard analytics.
9. Frontend code splitting and performance optimization.
10. Production-oriented security and monitoring.

## 21. Conclusion

DeployFlow was designed to demonstrate how a full-stack application can enforce meaningful software deployment workflows rather than simply store and display records.

The modular architecture separates user interaction, API processing, business logic and database persistence.

The deployment state machine, production approval restrictions and rollback history provide the foundation of the application's core functionality.

Building this project helped me understand the importance of designing backend rules carefully, preserving historical data and verifying application behavior through multiple testing approaches.

The current implementation provides a functional foundation that can be extended into a more comprehensive deployment management platform in the future.