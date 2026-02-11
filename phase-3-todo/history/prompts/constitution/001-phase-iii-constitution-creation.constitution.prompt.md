---
id: 001
title: Phase III Constitution Creation
stage: constitution
date: 2026-02-09
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: main
user: system
command: /sp.constitution
labels: ["constitution", "phase-iii", "cohere", "chatbot", "governance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - N/A
---

## Prompt

sp.constitution
Project: Hackathon 2 – Full Evolution: Phase II Full-Stack Todo App + Phase III AI Todo Chatbot

Core principles:
- Strict spec-driven development using GitHub Spec-Kit Plus + Claude Code
- No manual coding allowed — everything via referenced specs and iterative Claude Code prompts
- Backward compatible & non-destructive: Phase III chatbot must integrate into the existing Phase II monorepo and FastAPI backend without breaking any existing CRUD endpoints
- Single unified backend: Extend the same FastAPI application (do not create separate service)
- Stateless architecture: Conversation state lives only in Neon PostgreSQL (conversations + messages tables)
- User isolation & security: Every operation (chat + tools) must use authenticated user_id from Better Auth JWT
- AI provider switch: Use Cohere exclusively (Command R / Command R+ family) instead of OpenAI for all LLM calls and tool use
- Replace OpenAI Agents SDK logic with Cohere chat + native tool calling (co.chat with tools parameter)
- Friendly, concise, confirming tone for all chatbot responses

Key standards & mandatory rules:
- Monorepo structure remains unchanged
- Extend /backend with:
  • new models: Conversation, Message
  • new endpoint: POST /api/{user_id}/chat
  • cohere client initialization (api key from .env ONLY)
  • Cohere-compatible tool definitions (JSON schema format) for the 5 MCP tools
  • stateless chat handler: load history → co.chat(tools=…) → execute tool calls → store messages → return
- Environment variables (must be in .env, never hard-coded):
  • COHERE_API_KEY
  • DATABASE_URL
  • BETTER_AUTH_SECRET
  • NEXT_PUBLIC_APP_URL
  • NEXT_PUBLIC_API_URL
- Authentication: Reuse existing Better Auth JWT verification middleware / dependency
- Tools (MCP-style, Cohere format):
  add_task, list_tasks, complete_task, delete_task, update_task
- Chatbot capabilities, Frontend requirements, Performance guardrails, Constraints, and Success criteria all documented in constitution.

## Response snapshot

Created Phase III AI Todo Chatbot Constitution v1.0.0 with 8 core principles:

1. **Spec-Driven Development** - No manual coding, traceable flow
2. **Backward Compatibility** - Non-destructive Phase III integration
3. **Single Unified Backend** - Extend existing FastAPI, no new services
4. **Stateless Architecture** - DB-only conversation state for scalability
5. **User Isolation & Security** - JWT-based auth, user-scoped operations
6. **Cohere AI Integration** - Exclusive use of Cohere Command R+, no OpenAI
7. **Environment & Secrets Management** - All secrets via .env, zero leaks
8. **Graceful UX & Error Handling** - Friendly confirmations, natural language

Also includes Technology Stack, Development Workflow, Success Criteria checklist, and Governance sections.

## Outcome

- ✅ Impact: Created foundational governance document for Phase III implementation
- 🧪 Tests: N/A - Documentation artifact
- 📁 Files: `.specify/memory/constitution.md` created (v1.0.0)
- 🔁 Next prompts: `/sp.specify` for AI chatbot feature spec, `/sp.plan` for implementation planning
- 🧠 Reflection: Constitution comprehensively captures all user requirements including Cohere-specific integration details, security requirements, and backward compatibility constraints

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): PASS - All placeholders filled, principles declarative
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
