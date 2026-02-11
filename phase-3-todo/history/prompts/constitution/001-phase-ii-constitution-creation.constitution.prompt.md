---
id: 001
title: Phase II Todo Constitution Creation
stage: constitution
date: 2025-01-24
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: 001-cyberpunk-taskflow-frontend
user: developer
command: /sp.constitution
labels: ["constitution", "phase-ii", "governance", "setup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - null
---

## Prompt

/sp.constitution
Project: Hackathon 2 - Phase II: Todo Full-Stack Web Application
Core principles:
- Spec-driven development using GitHub Spec-Kit Plus and Claude Code
- No manual coding: All implementation via Claude Code prompts referencing specs
- Agentic workflow: Write spec → Generate plan → Break into tasks → Implement and iterate
- Strict adherence to provided technology stack and architecture
- Multi-user isolation: Each user only accesses their own tasks via JWT authentication
- Clarity and traceability: All changes driven by @specs/ references
Key standards:
- Monorepo structure exactly as defined in the guide
- Multiple CLAUDE.md files: Root for overview, frontend/ and backend/ for specific guidelines
- Specs organized in /specs/ with subfolders (features/, api/, database/, ui/)
- Authentication via Better Auth with JWT tokens (shared BETTER_AUTH_SECRET)
- Backend: FastAPI routes filter by authenticated user_id from JWT
- Frontend: Attach JWT to all API requests via /lib/api.ts
- Database: Neon Serverless PostgreSQL with SQLModel ORM
- API endpoints exactly as specified (user_id in path, but enforced by auth)
Constraints:
- Phase II features only: Task CRUD + Authentication (no chatbot yet)
- Use Next.js 16+ App Router, TypeScript, Tailwind CSS
- Responsive UI with server components default
- Environment variables: DATABASE_URL, BETTER_AUTH_SECRET
- Local development: docker-compose.yml for frontend + backend
- No deviations from spec files unless spec is updated first
Success criteria:
- Fully functional multi-user web app with signup/signin
- All task operations work with user isolation
- JWT auth properly integrated across frontend and backend
- Code implemented solely via Claude Code referencing specs
- Clean, tested implementation ready for Phase III extension (sub-agents and skills for chatbot)
- Reviewable process: Prompts, iterations, and spec updates documented

## Response snapshot

Created constitution v1.0.0 for Phase II Todo Full-Stack Web Application with:

**6 Core Principles:**
1. Spec-Driven Development (NON-NEGOTIABLE)
2. No Manual Coding - all via Claude Code prompts
3. Multi-User Isolation (SECURITY-CRITICAL)
4. Strict Technology Adherence
5. Monorepo Structure Compliance
6. Phase Scope Boundaries

**Additional Sections:**
- Technology Stack & Architecture (auth flow, API design, database schema)
- Development Workflow (agentic cycle, documentation, quality gates)
- Governance (amendment process, compliance verification, version policy)

**Template Compatibility:**
- plan-template.md ✅ Compatible
- spec-template.md ✅ Compatible
- tasks-template.md ✅ Compatible

## Outcome

- ✅ Impact: Established governance foundation for Phase II development
- 🧪 Tests: N/A - governance document
- 📁 Files: 1 file updated (.specify/memory/constitution.md)
- 🔁 Next prompts: Create feature specs, generate plans, break into tasks
- 🧠 Reflection: Constitution captures all user requirements with testable, declarative principles

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Monitor principle adherence during implementation
