# Project Constitution

**Project:** Hackathon II – The Evolution of Todo (Phase-wise Software Engineering Project)

**Version:** 1.0.0
**Date:** 2026-01-02
**Status:** Active

---

## 1. Project Objective

Build a phase-wise evolving Todo application that demonstrates the progression from a simple in-memory console program to a production-grade, cloud-native, AI-powered system using agentic development workflows.

### Success Criteria

- Each phase runs independently and passes its acceptance criteria
- All phases collectively demonstrate clean architectural evolution
- Zero manual coding; all code generated via Claude Code
- Reproducible builds and deployments at every phase

---

## 2. Core Principles

### 2.1 Spec-Driven Development (SDD)

All features must follow the specification lifecycle:
1. **Spec** → Define requirements in `specs/<feature>/spec.md`
2. **Plan** → Document architecture in `specs/<feature>/plan.md`
3. **Tasks** → Create actionable tasks in `specs/<feature>/tasks.md`
4. **Implementation** → Execute via `/sp.implement`
5. **Validation** → Verify against acceptance criteria

### 2.2 Agentic Development Workflow

- All code generation through Claude Code agents
- No manual edits to generated code
- Small, testable, referenceable changes
- Deterministic, auditable AI behavior

### 2.3 Incremental Evolution

- Each phase builds upon the previous
- Clear scope and acceptance criteria per phase
- No breaking changes unless explicitly specified
- Backward compatibility maintained where possible

### 2.4 Clean Architecture

- Separation of concerns across layers
- Console, API, AI, and infrastructure concerns isolated
- Framework-agnostic business logic where possible
- Consistent naming and structure across phases

---

## 3. Development Standards

### 3.1 Phase-Specific Scope

Each phase must adhere to its defined scope:
- **Phase I:** Python 3.13+, in-memory storage, console-based CLI
- **Phase II:** Next.js frontend, FastAPI backend, SQLModel, Neon DB
- **Phase III:** OpenAI ChatKit, Agents SDK, Official MCP SDK
- **Phase IV:** Docker, Minikube, Helm, kubectl-ai, kagent
- **Phase V:** Kafka, Dapr, DigitalOcean Kubernetes (DOKS)

### 3.2 Constraints

- **Phase I:** No database or external persistence
- No skipping phases
- No mixing of phase responsibilities
- No external services unless explicitly allowed
- Deadlines must be respected per phase schedule

### 3.3 Code Quality Standards

- All logic must be testable and deterministic
- Infrastructure code must be declarative (Dockerfile, Helm charts, manifests)
- AI agents must be deterministic, auditable, and prompt-controlled
- Kubernetes deployments must be reproducible locally before cloud rollout

---

## 4. Repository Structure

```
/
├── CLAUDE.md                    # Claude Code behavior instructions
├── README.md                    # Setup and execution instructions
├── constitution.md              # This file
├── .specify/
│   ├── memory/
│   │   └── constitution.md      # Copy of this constitution
│   ├── templates/               # SpecKit Plus templates
│   │   ├── spec-template.md
│   │   ├── plan-template.md
│   │   ├── tasks-template.md
│   │   ├── adr-template.md
│   │   ├── phr-template.prompt.md
│   │   └── checklist-template.md
│   └── scripts/                 # Build and utility scripts
├── specs/                       # Feature specifications
│   └── <feature>/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md
├── history/
│   ├── prompts/                 # Prompt History Records
│   │   ├── constitution/
│   │   ├── <feature>/
│   │   └── general/
│   └── adr/                     # Architecture Decision Records
└── src/                         # Application source code
```

---

## 5. Phase Schedule

| Phase | Description | Deadline |
|-------|-------------|----------|
| I | In-Memory Console App | Dec 7, 2025 |
| II | Full-Stack Web App | Dec 14, 2025 |
| III | AI-Powered Chatbot | Dec 21, 2025 |
| IV | Local Kubernetes Deployment | Jan 4, 2026 |
| V | Advanced Cloud Deployment | Jan 18, 2026 |

---

## 6. Deliverable Standards

### 6.1 Per-Phase Requirements

Each phase must deliver:
- Working application meeting acceptance criteria
- Clear documentation in `README.md`
- All source code under `src/`
- Infrastructure declarations (Dockerfile, Helm, manifests as applicable)
- Git tag or branch marking completion

### 6.2 Independent Buildability

- Each phase must run independently
- No dependencies on future phase code
- Reproducible from fresh clone
- Self-contained test suite

---

## 7. Non-Functional Requirements

### 7.1 Performance

- Console operations: < 100ms response time
- API endpoints: p95 < 200ms
- Database queries: p95 < 50ms
- AI responses: p95 < 5s

### 7.2 Reliability

- Availability: 99% per phase (where applicable)
- Error handling: Graceful degradation
- Recovery: Restartable from last valid state

### 7.3 Security

- No hardcoded secrets; use `.env`
- Input validation on all boundaries
- Audit trail for AI decisions
- Secrets rotation capability

### 7.4 Observability

- Structured logging
- Error tracing
- Metrics endpoint (where applicable)
- Health check endpoints (where applicable)

---

## 8. Code Standards

### 8.1 Language Conventions

- **Python:** PEP 8, type hints, docstrings
- **TypeScript/JavaScript:** ESLint, Prettier
- **SQL:** Readable, indexed queries
- **Configuration:** Declarative, version-controlled

### 8.2 Testing Requirements

- Unit tests for all business logic
- Integration tests for API endpoints
- E2E tests for critical user journeys
- Minimum 80% code coverage

### 8.3 Git Workflow

- Feature branches per specification
- Commit messages following conventional commits
- PRs for all changes
- Squash merge to main

---

## 9. AI Agent Standards

### 9.1 Determinism

- Prompts must produce consistent outputs
- Seed values for stochastic operations
- Deterministic test fixtures

### 9.2 Auditability

- All AI decisions logged
- Prompt versions tracked
- Response snapshots stored
- Full trace from input to output

### 9.3 Prompt Control

- Prompts versioned and reviewed
- No hardcoded prompts in application code
- Prompt templates stored separately
- A/B testing capability

---

## 10. Compliance

### 10.1 Must Follow

- `/sp.constitution` for project principles
- `/sp.specify` for feature specifications
- `/sp.plan` for architecture decisions
- `/sp.tasks` for implementation tasks
- `/sp.implement` for execution
- `/sp.phr` for prompt history records
- `/sp.adr` for architecture decisions

### 10.2 Must Not

- Skip SDD phases
- Mix phase responsibilities
- Hardcode secrets or tokens
- Make unreproducible changes
- Edit generated code manually

---

## 11. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-02 | Claude Code | Initial constitution |

---

*This constitution is authoritative. All team members and agents must adhere to these principles.*
