# EDMO 360 — Campaign Planner

A full-stack campaign planning platform that transforms an event brief into marketing recommendations, campaign assets, approvals, and simulated campaign launches for the fictional **Connected University**.

**Live Demo:** https://echo-360.vercel.app/  
**GitHub:** https://github.com/nitin-devx/echo-360

---

## 1. Overview

EDMO 360 helps marketing teams plan and manage university marketing campaigns through a structured workflow.

A marketing user can:

1. Create a campaign using an event brief.
2. Generate channel-specific marketing recommendations.
3. Review and customize recommended budgets.
4. Generate campaign assets using a template-based content generator.
5. Edit, regenerate, validate, and approve assets.
6. Launch campaigns after all required approvals.

The application enforces permissions, validation rules, and approval requirements on the backend rather than relying only on frontend restrictions.

## 2. Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs |
| Validation | Zod and custom asset validation |
| Testing | Vitest |
| Deployment | Vercel (frontend), Render (backend) |

## 3. Features

### Campaign Management
- Create campaigns from event briefs.
- Store campaign information and lifecycle status.
- Manage campaign planning and approval workflows.

### Marketing Recommendations
- Generate six marketing channel recommendations.
- Provide channel-specific target audiences.
- Explain the reasoning behind recommendations.
- Customize recommended budgets.
- Calculate estimated registrations based on budget allocation.

### Content Generation
- Template-based content generation.
- Generate channel-specific advertising copy.
- Generate landing page content.
- Generate registration form content.
- Support asset editing and regeneration.

### Asset Validation
- Google Search headline limit: 30 characters.
- Google Search description limit: 90 characters.
- Detect prohibited admission and outcome promises.
- Require email consent in registration forms.
- Validate assets before approval.

### Approval Workflow
- Approve individual campaign assets.
- Editing or regenerating an approved asset returns it to draft.
- Prevent campaign launch when assets are pending approval.
- Enforce approval requirements on the server.

### Campaign Launch
- Simulated campaign launch.
- Database transaction for launch operations.
- Row-level locking to protect against concurrent launch requests.
- Require all campaign assets to be approved.

### Authentication and Authorization
- JWT-based authentication.
- Marketing and Admissions Advisor roles.
- Role-based access control.
- Protected backend routes.

### Audit Logging
- Record campaign-related actions.
- Associate actions with users.
- Store action details and timestamps.

## 4. Application Workflow

```text
Login
  |
  v
Create Campaign
  |
  v
Generate Recommendations
  |
  v
Select Marketing Channels
  |
  v
Review and Approve Plan
  |
  v
Generate Campaign Assets
  |
  v
Edit and Validate Assets
  |
  v
Approve All Assets
  |
  v
Launch Campaign
  |
  v
View Campaign Status and Audit Logs
```

## 5. Architecture

The application follows a layered backend architecture.

```text
React + Vite Frontend
        |
        | HTTP Requests / JWT
        v
Express Backend
        |
        v
Authentication Middleware
        |
        v
Role-Based Authorization
        |
        v
Controllers
        |
        v
Services
        |
        +----------------------+
        |                      |
        v                      v
   Repositories          Content Generator
        |                      |
        v                      v
   PostgreSQL            Template Generator
        |
        +----------------------+
        |
        v
   Audit Logs
```

### Backend Design

- **Routes:** Define API endpoints.
- **Middleware:** Handle authentication and authorization.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Implement business logic and workflow rules.
- **Repositories:** Handle database operations.
- **Validators:** Enforce input and campaign asset rules.
- **Content Generator:** Separates content generation from campaign business logic.

## 6. Database Design

The application uses PostgreSQL for persistent storage.

| Table | Purpose |
|---|---|
| `users` | User credentials and roles |
| `campaigns` | Campaign details and lifecycle status |
| `recommendations` | Channel recommendations, audiences and budgets |
| `campaign_assets` | Generated content and approval status |
| `audit_logs` | User actions and audit history |

## 7. Security and Business Rules

Important business rules are enforced server-side.

- Users must authenticate before accessing protected endpoints.
- Role permissions are checked by backend middleware.
- Campaign plans must be approved before proceeding.
- Assets must pass validation before approval.
- Campaign launch requires every asset to be approved.
- Launch operations use database transactions and row-level locking.
- Editing or regenerating assets resets their approval status.

## 8. Local Setup

### Prerequisites

- Node.js (LTS recommended)
- npm
- PostgreSQL database with SSL support

### Installation

**Command 1 — Clone the repository**

```bash
git clone https://github.com/nitin-devx/echo-360.git
```

**Command 2 — Install backend dependencies and configure environment**

```bash
cd echo-360/server && npm install && cp .env.example .env
```

Edit `server/.env` and configure:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_random_secret
```

**Command 3 — Initialize the database and start the backend**

```bash
npm run db:setup && npm run dev
```

**Command 4 — Open a second terminal, install frontend dependencies and start the frontend**

```bash
cd echo-360/client && npm install && npm run dev
```

**Command 5 — Open the local application**

Visit the Vite development URL shown in the terminal, usually:

```text
http://localhost:5173
```

## 9. Demo Credentials

The application includes demo accounts for evaluating role-based access.

| Role | Email | Password |
|---|---|---|
| Marketing | marketing@example.edu | Marketing@123 |
| Admissions Advisor | advisor@example.edu | Advisor@123 |

The Marketing account has campaign planning access. The Admissions Advisor account is restricted from accessing the marketing planner.

*These credentials are for demonstration purposes only.*

## 10. Running Tests

Run the backend test suite:

```bash
cd server
npm test -- --run
```

The tests use Vitest.

## 11. Design Decisions and Trade-offs

- **Layered architecture:** Separates HTTP handling, business logic, and database access.
- **Server-side authorization:** Prevents users from bypassing permissions through direct API requests.
- **Transactional launch:** Uses database transactions and row-level locking to protect campaign launch operations.
- **Template-based generation:** Provides deterministic content generation without requiring an external AI API.
- **Generator abstraction:** Allows an LLM provider to be added behind the existing content generation interface.
- **Approval reset:** Any asset modification requires approval again.
- **Pattern-based promise detection:** Provides basic prohibited-claim detection, but unusual wording may require more advanced semantic validation.

## 12. Current Limitations and Future Improvements

- Add an optional LLM-based content generation provider.
- Improve semantic detection of misleading marketing claims.
- Add frontend tests and more API integration tests.
- Add more comprehensive asset schema validation.
- Add the optional plain-language chat flow for planning campaigns.

## 13. Use of AI Tools

I used Claude as a coding assistant for debugging, writing much of the frontend (styles, drafts, launch and audit screens), backend fixes, extra tests and documentation. I applied the changes step by step and checked them with builds, tests and manual testing.

---

**Project:** EDMO 360 Campaign Planner  
**Repository:** https://github.com/nitin-devx/echo-360  
**Live Application:** https://echo-360.vercel.app/