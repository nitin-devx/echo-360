# EDMO 360 Campaign Planner

A marketing user turns an event brief into approved, launched (simulated) campaigns for the fictional Connected University.

**Live demo:** https://echo-360.vercel.app (the first request can be slow while the free backend wakes up)

## Setup
Needs Node.js and a PostgreSQL database that accepts SSL connections.

    cd server && npm install
    cp .env.example .env        # then fill in DATABASE_URL and JWT_SECRET
    npm run db:setup            # creates tables and demo users
    npm run dev
    cd ../client && npm install && npm run dev    # in a second terminal

## Demo logins
| Role | Email | Password |
|---|---|---|
| Marketing (full access) | marketing@example.edu | Marketing@123 |
| Admissions advisor (no planner access) | advisor@example.edu | Advisor@123 |

## Architecture

    React + Vite  --HTTP/JWT-->  Express
    Routes -> Auth/role middleware -> Controllers -> Services -> Repositories -> PostgreSQL
                                                        |-> ContentGenerator (TemplateGenerator)
                                                        |-> Asset validator, audit log

## Data model
- users: email, password_hash, role
- campaigns: brief fields, status (draft, planned, launched)
- recommendations: campaign, channel, audience, reason, budget, cost per registration, selected
- campaign_assets: campaign, type, channel, content (JSON), status (draft, approved)
- audit_logs: campaign, user, action, entity, details, time

## Key decisions
- Role checks, approval gates and content checks run on the server.
- Launch locks the campaign row in a transaction and requires every asset to be approved.
- Editing or regenerating an asset returns it to draft.
- The plan is locked once approved.
- Templates work offline. No LLM provider is implemented (it is optional).
- Promise detection uses pattern matching, so unusual wording can slip through.

## Tests

    cd server && npm test -- --run

## What I would build next
- An LLM provider behind the same generator interface
- Stricter validation of each asset type's structure
- UI and API integration tests
- The plain-language chat flow

## Use of AI tools
I used Claude for debugging, for much of the frontend code (styles, drafts, launch and audit screens), and for backend fixes, the added tests and this README.
