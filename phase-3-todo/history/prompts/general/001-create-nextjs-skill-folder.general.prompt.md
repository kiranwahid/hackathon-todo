---
id: 001
title: Create Next.js Skill Folder Structure
stage: general
date: 2025-01-24
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: 001-cyberpunk-taskflow-frontend
user: developer
command: /agents
labels: ["nextjs", "skills", "setup", "configuration"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .claude/skills/nextjs/skill.md
tests:
  - null
---

## Prompt

create a skills folder in .claude and inside the folder create the next js folder and inside the next js folder create skill.md and written a prompt of next js

## Response snapshot

Created the `.claude/skills/nextjs/skill.md` file with a comprehensive Next.js development skill prompt covering:

1. **Core Competencies**: App Router (v14+), React Server Components, data fetching patterns, rendering strategies, performance optimization
2. **Project Structure Convention**: Organized folder structure with route groups, components, lib, and hooks
3. **Best Practices**: Component architecture, Server Actions, error handling, loading states, Metadata API
4. **TypeScript Patterns**: Page props, layout props, route handler types
5. **Common Integrations**: Authentication, Tailwind CSS styling, state management, database access

## Outcome

- ✅ Impact: Created skills folder structure for storing development prompts/guides
- 🧪 Tests: N/A - configuration file
- 📁 Files: 1 file created (.claude/skills/nextjs/skill.md)
- 🔁 Next prompts: Can create additional skills for other frameworks (FastAPI, React, etc.)
- 🧠 Reflection: Skills folder provides reusable context for Next.js development tasks

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Add more framework-specific skills as needed
