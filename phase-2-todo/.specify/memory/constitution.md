<!--
================================================================================
SYNC IMPACT REPORT
================================================================================
Version Change: 1.0.0 (initial) → 1.0.0
Modified Principles: N/A (initial creation)
Added Sections:
  - Core Principles (6 principles)
  - Technology Stack & Architecture
  - Development Workflow
  - Governance
Removed Sections: N/A (template placeholders replaced)
Templates Status:
  - .specify/templates/plan-template.md ✅ Compatible (web app structure aligns)
  - .specify/templates/spec-template.md ✅ Compatible (user stories format aligns)
  - .specify/templates/tasks-template.md ✅ Compatible (phase structure aligns)
Follow-up TODOs: None
================================================================================
-->

# Hackathon 2 - Phase II: Todo Full-Stack Web Application Constitution

## Core Principles

### I. Spec-Driven Development (NON-NEGOTIABLE)

All implementation MUST be driven by specifications stored in `/specs/`. No code changes are permitted without a corresponding spec reference.

- Every feature starts with a specification document
- Implementation MUST reference specific spec sections
- Code changes without spec backing are rejected
- Specs are the single source of truth for requirements

**Rationale**: Ensures traceability, prevents scope creep, and maintains alignment between requirements and implementation.

### II. No Manual Coding

All implementation MUST be performed via Claude Code prompts that reference specifications. Direct manual coding is prohibited.

- Developers write prompts, not code
- All prompts MUST reference relevant `@specs/` files
- Changes are documented through Prompt History Records (PHRs)
- Agentic workflow: Spec → Plan → Tasks → Implement → Iterate

**Rationale**: Ensures consistency, traceability, and leverages AI-assisted development while maintaining human oversight through specifications.

### III. Multi-User Isolation (SECURITY-CRITICAL)

Each user MUST only access their own data. User isolation is enforced at every layer.

- JWT authentication required for all protected endpoints
- Backend routes MUST filter by authenticated `user_id` from JWT
- Frontend MUST attach JWT to all API requests via `/lib/api.ts`
- Database queries MUST include user scope in WHERE clauses
- No cross-user data access under any circumstances

**Rationale**: Security and privacy are non-negotiable. User data isolation prevents unauthorized access and maintains trust.

### IV. Strict Technology Adherence

Implementation MUST use exactly the specified technology stack with no substitutions.

- **Frontend**: Next.js 16+ App Router, TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python), SQLModel ORM
- **Database**: Neon Serverless PostgreSQL
- **Authentication**: Better Auth with JWT tokens
- **Environment**: `DATABASE_URL`, `BETTER_AUTH_SECRET`
- **Development**: docker-compose.yml for local orchestration

**Rationale**: Stack consistency ensures predictable behavior, simplifies debugging, and maintains compatibility across the codebase.

### V. Monorepo Structure Compliance

Project structure MUST follow the exact layout defined in specifications.

```text
/
├── CLAUDE.md                 # Root overview and guidelines
├── frontend/
│   ├── CLAUDE.md            # Frontend-specific guidelines
│   └── src/
│       ├── app/             # Next.js App Router pages
│       ├── components/      # React components
│       └── lib/             # Utilities, API client, auth
├── backend/
│   ├── CLAUDE.md            # Backend-specific guidelines
│   └── src/
│       ├── api/             # FastAPI routes
│       ├── models/          # SQLModel entities
│       └── services/        # Business logic
├── specs/
│   ├── features/            # Feature specifications
│   ├── api/                 # API endpoint specs
│   ├── database/            # Schema specifications
│   └── ui/                  # UI component specs
└── docker-compose.yml       # Local development orchestration
```

**Rationale**: Consistent structure enables navigation, reduces cognitive load, and ensures all team members (human and AI) can locate resources predictably.

### VI. Phase Scope Boundaries

Phase II is strictly limited to Task CRUD and Authentication. No scope expansion is permitted.

**In Scope (Phase II)**:
- User signup and signin functionality
- JWT-based authentication flow
- Task Create, Read, Update, Delete operations
- User-scoped task filtering
- Responsive UI with server components

**Out of Scope (Reserved for Phase III)**:
- AI chatbot integration
- Sub-agents and skills
- Advanced analytics
- Third-party integrations

**Rationale**: Scope discipline prevents feature creep, ensures deliverable quality, and maintains focus on core functionality.

## Technology Stack & Architecture

### Authentication Flow

1. User authenticates via Better Auth (signup/signin)
2. Better Auth issues JWT token with `user_id` claim
3. Frontend stores JWT and attaches to all API requests
4. Backend validates JWT using shared `BETTER_AUTH_SECRET`
5. Backend extracts `user_id` from JWT for data scoping

### API Design

- RESTful endpoints following `/api/v1/` prefix convention
- All task endpoints require authentication header
- User ID in path is validated against JWT `user_id`
- Standard HTTP status codes for responses
- JSON request/response bodies

### Database Schema

- Users table: `id`, `email`, `name`, `created_at`, `updated_at`
- Tasks table: `id`, `user_id` (FK), `title`, `description`, `status`, `priority`, `due_date`, `created_at`, `updated_at`
- All queries MUST include `user_id` filter for task operations

## Development Workflow

### Agentic Development Cycle

1. **Specify** (`/sp.specify`): Create feature specification from requirements
2. **Plan** (`/sp.plan`): Generate implementation plan with architecture decisions
3. **Task** (`/sp.tasks`): Break plan into testable, actionable tasks
4. **Implement** (`/sp.implement`): Execute tasks via Claude Code
5. **Iterate**: Refine based on feedback, update specs if needed

### Documentation Requirements

- All prompts recorded in `history/prompts/`
- Architectural decisions documented via `/sp.adr`
- Spec changes require explicit approval before implementation
- PHR created for every significant interaction

### Quality Gates

- [ ] Spec exists and is approved before implementation
- [ ] Implementation references specific spec sections
- [ ] JWT authentication properly integrated
- [ ] User isolation verified at all data access points
- [ ] Responsive UI tested on mobile and desktop
- [ ] No scope creep beyond Phase II boundaries

## Governance

### Amendment Process

1. Propose change with rationale and impact analysis
2. Document affected specifications and code areas
3. Obtain approval before implementing changes
4. Update constitution version per semantic versioning
5. Propagate changes to dependent templates and docs

### Compliance Verification

- All PRs MUST verify alignment with constitution principles
- Complexity beyond spec MUST be justified with ADR
- Security violations (user isolation, auth bypass) are blocking issues
- Runtime guidance in CLAUDE.md files supersedes general practices

### Version Policy

- **MAJOR**: Breaking changes to principles or governance
- **MINOR**: New principles, sections, or material expansions
- **PATCH**: Clarifications, typo fixes, non-semantic refinements

**Version**: 1.0.0 | **Ratified**: 2025-01-24 | **Last Amended**: 2025-01-24
