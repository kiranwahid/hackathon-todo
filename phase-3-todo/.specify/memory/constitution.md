<!--
SYNC IMPACT REPORT
==================
Version change: 0.0.0 → 1.0.0 (MAJOR: Initial constitution creation)

Added sections:
- Principle I: Spec-Driven Development
- Principle II: Backward Compatibility
- Principle III: Single Unified Backend
- Principle IV: Stateless Architecture
- Principle V: User Isolation & Security
- Principle VI: Cohere AI Integration
- Principle VII: Environment & Secrets Management
- Principle VIII: Graceful UX & Error Handling
- Technology Stack (Section 2)
- Development Workflow (Section 3)
- Governance

Removed sections: None (initial creation)

Templates requiring updates:
- .specify/templates/plan-template.md: ✅ Reviewed - Constitution Check section aligns
- .specify/templates/spec-template.md: ✅ Reviewed - Requirements section compatible
- .specify/templates/tasks-template.md: ✅ Reviewed - Phase structure compatible

Follow-up TODOs: None
-->

# Phase III AI Todo Chatbot Constitution

## Core Principles

### I. Spec-Driven Development

All implementation MUST follow strict spec-driven development using GitHub Spec-Kit Plus and Claude Code.

- **No manual coding allowed**: Every feature is implemented via referenced specs and iterative Claude Code prompts
- **Traceable flow**: Judges MUST see clean spec → plan → implementation flow
- **Claude Code is the implementation tool**: All code changes are made through Claude Code following approved specifications

**Rationale**: Ensures reproducibility, auditability, and demonstrates the spec-driven methodology for hackathon evaluation.

### II. Backward Compatibility

Phase III chatbot MUST integrate into the existing Phase II monorepo without breaking any existing functionality.

- **Non-destructive**: Phase III additions may NOT remove or modify Phase II endpoints unless explicitly for shared auth/DB
- **100% compatibility**: Existing Todo web UI + API MUST work identically after Phase III changes
- **Monorepo structure unchanged**: Do not reorganize existing folder structures

**Rationale**: Demonstrates incremental delivery capability and protects existing user-facing functionality.

### III. Single Unified Backend

Extend the same FastAPI application; do NOT create a separate service.

- **Single codebase**: All chatbot functionality lives in `/backend` alongside existing endpoints
- **Shared infrastructure**: Reuse existing database connection, models, and utilities
- **New additions required**:
  - Models: `Conversation`, `Message`
  - Endpoint: `POST /api/{user_id}/chat`
  - Cohere client initialization
  - Tool definitions in Cohere-compatible JSON schema format

**Rationale**: Simplifies deployment, reduces operational complexity, and maintains architectural consistency.

### IV. Stateless Architecture

Conversation state MUST live only in Neon PostgreSQL, never in application memory.

- **Database tables**: `conversations` and `messages` tables store all chat history
- **Request pattern**: Load history → co.chat(tools=…) → execute tool calls → store messages → return
- **Horizontal scalability**: Application MUST remain stateless for horizontal scaling
- **Conversation resumption**: Support `conversation_id` for persistent and resumable conversations

**Rationale**: Enables horizontal scaling, fault tolerance, and conversation persistence across sessions.

### V. User Isolation & Security

Every operation (chat + tools) MUST use authenticated `user_id` from Better Auth JWT.

- **Reuse existing auth**: Use existing Better Auth JWT verification middleware/dependency
- **Scoped operations**: All 5 tools MUST filter by authenticated user's ID
- **JWKS caching**: Cache JWKS if still using from Phase II for performance
- **No cross-user access**: Users can NEVER see or modify other users' data

**Rationale**: Ensures data privacy, security compliance, and prevents unauthorized access.

### VI. Cohere AI Integration

Use Cohere exclusively (Command R / Command R+ family) for all LLM calls and tool use.

- **No OpenAI**: No OpenAI code or dependencies allowed; replace all OpenAI Agents SDK logic
- **Model preference**: Use `command-r-plus` (or latest available) for best tool use performance
- **Native tool calling**: Use `co.chat` with `tools` parameter for function calling
- **Tool definitions**: Define 5 MCP-style tools in Cohere JSON schema format:
  - `add_task`: Create new tasks
  - `list_tasks`: List user's tasks
  - `complete_task`: Mark tasks as done
  - `delete_task`: Remove tasks
  - `update_task`: Modify task details
- **Performance guardrail**: Limit conversation history sent to Cohere (last 10-20 messages)

**Rationale**: Meets hackathon requirement for Cohere integration and ensures consistent AI behavior.

### VII. Environment & Secrets Management

All secrets MUST come from `.env` via `os.getenv` or pydantic-settings; NEVER hard-coded.

- **Required environment variables**:
  - `COHERE_API_KEY`: Cohere API authentication
  - `DATABASE_URL`: Neon PostgreSQL connection string
  - `BETTER_AUTH_SECRET`: JWT verification secret
  - `NEXT_PUBLIC_APP_URL`: Frontend application URL
  - `NEXT_PUBLIC_API_URL`: Backend API URL
- **Zero leaked secrets**: Repository, specs, plans, and prompts MUST contain zero secrets
- **Loading method**: Use `os.getenv()` or pydantic-settings `BaseSettings`

**Rationale**: Prevents security vulnerabilities and ensures safe deployment across environments.

### VIII. Graceful UX & Error Handling

Chatbot MUST provide friendly, concise, confirming responses with graceful error handling.

- **Confirmation messages**: Every action MUST be confirmed (e.g., "Task created: Buy groceries")
- **Natural language understanding**: Support varied inputs:
  - Create: "add …", "remember to …"
  - List: "show me …", "what's pending?"
  - Complete: "mark done", "finished task 3"
  - Delete: "remove …", "delete task 5"
  - Update: "change title to …"
  - User info: "who am I?", "my email?"
- **Error messages**: Use friendly language (e.g., "Sorry, I couldn't find that task")
- **Ambiguous input handling**: Handle unclear requests gracefully

**Rationale**: Ensures positive user experience and demonstrates intelligent chatbot behavior.

## Technology Stack

### Backend (Extend Existing)

- **Framework**: FastAPI (existing)
- **Database**: Neon PostgreSQL (existing)
- **ORM**: SQLModel (existing)
- **Auth**: Better Auth JWT verification (existing)
- **AI Provider**: Cohere Python SDK (`cohere`)
- **New Models**: `Conversation`, `Message` in SQLModel

### Frontend (Minimal Changes)

- **Framework**: Next.js (existing)
- **Chat UI**: OpenAI ChatKit (pointing to `/api/{user_id}/chat`)
- **Domain allowlist**: Required for hosted version

### Environment

- **Deployment**: Docker Compose (existing)
- **Database**: Neon PostgreSQL (existing)
- **Secrets**: `.env` file, never committed

## Development Workflow

### Phase III Implementation Flow

1. **Spec**: Define chatbot feature requirements in `/specs/ai-chatbot/spec.md`
2. **Plan**: Create implementation plan in `/specs/ai-chatbot/plan.md`
3. **Tasks**: Generate tasks in `/specs/ai-chatbot/tasks.md`
4. **Implement**: Execute tasks via Claude Code following TDD where applicable
5. **Validate**: Verify backward compatibility and all success criteria

### Success Criteria (Mandatory)

- [ ] Existing Todo web UI + API works 100% after changes
- [ ] Chatbot endpoint responds intelligently using Cohere + tool calls
- [ ] All 5 tools execute correctly with DB writes/reads filtered by authenticated user
- [ ] Conversations are persistent and resumable via `conversation_id`
- [ ] Chatbot gives friendly confirmations and handles ambiguous inputs gracefully
- [ ] Clean, traceable spec → plan → implementation flow visible to judges
- [ ] Zero leaked secrets in repository or prompts
- [ ] Application remains horizontally scalable (stateless)

### Prohibited Actions

- Removing or breaking Phase II functionality
- Using OpenAI or any non-Cohere AI provider
- Hard-coding secrets anywhere
- Creating separate backend services
- Storing conversation state in memory

## Governance

### Amendment Procedure

1. Propose change with rationale in PR description
2. Review against existing principles for conflicts
3. Update constitution with semantic version bump
4. Propagate changes to dependent templates (plan, spec, tasks)
5. Document in ADR if architecturally significant

### Versioning Policy

- **MAJOR**: Backward-incompatible governance/principle removals or redefinitions
- **MINOR**: New principle/section added or materially expanded guidance
- **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements

### Compliance

- All PRs MUST verify compliance with these principles
- Complexity beyond principles MUST be justified
- Use `CLAUDE.md` for runtime development guidance

### Precedence

This constitution **overrides** any conflicting instructions from previous phases regarding AI provider. All Phase III implementation MUST explicitly reference this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-02-09 | **Last Amended**: 2026-02-09
