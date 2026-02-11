---
id: 001
title: Create NL to Tool Mapping Specification
stage: spec
date: 2026-02-09
surface: agent
model: claude-sonnet-4.5
feature: 011-nl-tool-mapping
branch: 011-nl-tool-mapping
user: user
command: /sp.specify
labels: ["nlp", "intent-detection", "tool-mapping", "keywords", "phase-iii"]
links:
  spec: specs/011-nl-tool-mapping/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/011-nl-tool-mapping/spec.md
  - specs/011-nl-tool-mapping/checklists/requirements.md
tests:
  - N/A (specification phase - no tests)
---

## Prompt

Natural Language to Tool Mapping

- Parse user intent and map to MCP tools:
  - "add", "create", "new", "add task", "create task" → `add_task`
  - "show", "list", "pending", "my tasks", "what are my tasks" → `list_tasks` (with optional status filter)
  - "complete", "done", "mark as done", "finish task" → `complete_task`
  - "delete", "remove", "clear task" → `delete_task`
  - "update", "edit", "change" → `update_task`

## Response snapshot

Created comprehensive specification for Natural Language to Tool Mapping with:

**User Stories (9 total)**:
- P1: Detect add/list/complete/delete/update intents, extract task ID, extract title
- P2: Handle ambiguous intent, support status filters

**Functional Requirements (14 FRs)**:
- Intent detection for all 5 operations with keyword lists
- Task ID extraction (numeric formats)
- Title extraction (various delimiters)
- Status filter extraction
- Ambiguity handling
- Confidence scoring

**Intent Mapping Table**:
| Intent | Tool | Keywords |
|--------|------|----------|
| Create | add_task | add, create, new, remind me, I need to |
| List | list_tasks | show, list, pending, my tasks, what are |
| Complete | complete_task | complete, done, mark as done, finish |
| Delete | delete_task | delete, remove, clear task, get rid of |
| Update | update_task | update, edit, change, rename, modify |

**Accuracy Targets**:
- 95% explicit keywords
- 85% implicit phrases
- <50ms parsing latency

## Outcome

- ✅ Impact: Enables reliable natural language interpretation for AI agent
- 🧪 Tests: N/A (specification phase)
- 📁 Files: 2 files created (spec.md, requirements.md)
- 🔁 Next prompts: /sp.plan for implementation planning
- 🧠 Reflection: Comprehensive keyword mapping with confidence scoring

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Checklist validation PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
