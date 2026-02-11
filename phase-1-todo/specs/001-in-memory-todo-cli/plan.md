# Implementation Plan: In-Memory Console Todo Application

**Branch**: `001-in-memory-todo-cli` | **Date**: 2026-01-02 | **Spec**: [spec.md](./spec.md)

## Summary

Build a clean, 4-layer console-based Todo application using Python 3.13+ with in-memory storage. The application follows a clean architecture pattern separating concerns into CLI, Application, Domain, and Infrastructure layers. All data persists only for the duration of a single session. The implementation is fully deterministic and testable, using only Python standard library.

## Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Version** | Python 3.13+ |
| **Primary Dependencies** | None (standard library only) |
| **Storage** | In-memory dictionary (no persistence) |
| **Testing** | Python `unittest` (standard library) |
| **Target Platform** | Cross-platform CLI (Windows, macOS, Linux) |
| **Project Type** | Single console application |
| **Performance Goals** | Sub-second response for all operations |
| **Constraints** | No external dependencies, no files, no databases |
| **Scale/Scope** | Single user, single session, unlimited tasks |

## Constitution Check

| Rule | Status | Notes |
|------|--------|-------|
| Phase I: No database or external persistence | ✅ Pass | In-memory storage only |
| All logic testable and deterministic | ✅ Pass | Pure Python, no randomness |
| Framework-agnostic business logic | ✅ Pass | Domain layer isolated |
| No external services | ✅ Pass | Standard library only |
| Single CLI entry point | ✅ Pass | `main.py` as entry |

## Project Structure

```
src/
├── cli/
│   ├── __init__.py
│   ├── main.py              # Entry point, application lifecycle
│   ├── menu.py              # Menu display and navigation
│   └── input_handler.py     # User input validation and parsing
├── domain/
│   ├── __init__.py
│   └── todo.py              # Todo model with business logic
├── application/
│   ├── __init__.py
│   └── services.py          # Use cases (CRUD operations)
└── infrastructure/
    ├── __init__.py
    └── repository.py        # In-memory task storage

tests/
├── unit/
│   ├── test_todo.py         # Domain model tests
│   ├── test_repository.py   # Storage tests
│   └── test_services.py     # Use case tests
└── __init__.py
```

**Structure Decision**: Standard 4-layer clean architecture with isolated concerns. Each layer has a clear responsibility and dependency direction (CLI → Application → Domain ← Infrastructure).

## Architecture

### Layer Responsibilities

```
┌─────────────────────────────────────────────────────────────┐
│                        CLI Layer                            │
│  Responsibilities:                                          │
│  - Display menu and options to user                        │
│  - Capture and validate user input                         │
│  - Format and display output                               │
│  - Route commands to application services                  │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                       │
│  Responsibilities:                                          │
│  - Coordinate use cases                                    │
│  - Transform data between layers                           │
│  - Handle operation sequencing                             │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Responsibilities:                                          │
│  - Todo entity definition                                  │
│  - Business rules and invariants                           │
│  - Pure business logic (no I/O)                            │
├─────────────────────────────────────────────────────────────┤
│                   Infrastructure Layer                      │
│  Responsibilities:                                          │
│  - In-memory task storage                                  │
│  - ID generation                                           │
│  - Data persistence (session-scoped)                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Input
    ↓
CLI Layer (menu.py / input_handler.py)
    ↓
Application Layer (services.py)
    ↓
Domain Layer (todo.py)
    ↓
Infrastructure Layer (repository.py)
    ↓
[In-Memory Dictionary Storage]
    ↑
    ↑
    ↓
Result flows back up through layers
    ↓
CLI Layer displays result to user
```

### Key Design Decisions

#### ADR-001: In-Memory Storage Data Structure

| Aspect | Decision |
|--------|----------|
| **Data Structure** | Dictionary (`dict[int, Todo]`) keyed by task ID |
| **Rationale** | O(1) lookup, update, and delete operations. Simpler than list for direct access by ID. |
| **Trade-offs** | OrderedDict not needed since Python 3.7+ guarantees dict insertion order |

#### ADR-002: Task ID Generation Strategy

| Aspect | Decision |
|--------|----------|
| **Strategy** | Auto-incrementing integer starting from 1 |
| **Implementation** | Repository maintains `_next_id` counter |
| **Rationale** | Simple, predictable, human-readable IDs |
| **Edge Case** | If all tasks deleted, counter continues (avoids ID reuse complexity) |

#### ADR-003: Error Handling Approach

| Aspect | Decision |
|--------|----------|
| **Strategy** | ValueError for invalid inputs, custom exceptions for domain errors |
| **Error Messages** | User-friendly, actionable messages in English |
| **Recovery** | CLI catches exceptions and prompts user to retry |
| **Exception Types** | `TaskNotFoundError`, `InvalidInputError`, `EmptyTitleError` |

### Module Interfaces

/#### Domain Layer: `todo.py`

```python
class Todo:
    id: int
    title: str
    is_complete: bool

    def __init__(self, id: int, title: str, is_complete: bool = False)
    def toggle(self) -> None
    def update_title(self, new_title: str) -> None
```

#### Application Layer: `services.py`

```python
class TodoService:
    def __init__(self, repository: TodoRepository)

    def create_task(self, title: str) -> Todo
    def list_tasks(self) -> list[Todo]
    def get_task(self, task_id: int) -> Todo | None
    def update_task(self, task_id: int, new_title: str) -> Todo
    def delete_task(self, task_id: int) -> None
    def toggle_task(self, task_id: int) -> Todo
```

#### Infrastructure Layer: `repository.py`

```python
class TodoRepository:
    def __init__(self)
    def save(self, todo: Todo) -> None
    def find_by_id(self, task_id: int) -> Todo | None
    def find_all(self) -> list[Todo]
    def delete(self, task_id: int) -> None
    def exists(self, task_id: int) -> bool
```

#### CLI Layer: `menu.py`

```python
def show_menu() -> str
def get_user_choice() -> str
def handle_add_task(service: TodoService) -> None
def handle_list_tasks(service: TodoService) -> None
def handle_update_task(service: TodoService) -> None
def handle_delete_task(service: TodoService) -> None
def handle_toggle_task(service: TodoService) -> None
def handle_exit() -> bool  # Returns True to exit
```

## Task Breakdown

### Phase 1: Foundation (Domain & Infrastructure)

| Task ID | Description | Acceptance Criteria |
|---------|-------------|---------------------|
| T-001 | Create project structure with `src/` and `tests/` | Directory structure exists with `__init__.py` files |
| T-002 | Define Todo domain model in `domain/todo.py` | `Todo` class with `id`, `title`, `is_complete` attributes; `toggle()` and `update_title()` methods |
| T-003 | Implement in-memory repository in `infrastructure/repository.py` | `TodoRepository` with `save()`, `find_by_id()`, `find_all()`, `delete()`, `exists()` methods |
| T-004 | Write unit tests for Todo model | Tests cover initialization, toggle, update_title |
| T-005 | Write unit tests for repository | Tests cover all CRUD operations, ID generation |

### Phase 2: Application Layer

| Task ID | Description | Acceptance Criteria |
|---------|-------------|---------------------|
| T-006 | Implement TodoService in `application/services.py` | Service implements all 5 CRUD operations |
| T-007 | Write unit tests for TodoService | Tests cover all operations with valid and invalid inputs |
| T-008 | Define custom exceptions (`TaskNotFoundError`, `InvalidInputError`, `EmptyTitleError`) | Exceptions defined with appropriate messages |

### Phase 3: CLI Layer

| Task ID | Description | Acceptance Criteria |
|---------|-------------|---------------------|
| T-009 | Create entry point in `cli/main.py` | Application starts, runs loop, exits on command |
| T-010 | Implement menu display in `cli/menu.py` | Menu shows all options clearly, handles navigation |
| T-011 | Implement input validation in `cli/input_handler.py` | Validates task IDs, non-empty titles, handles cancellation |
| T-012 | Connect CLI to application services | All menu options call appropriate service methods |
| T-013 | Implement error handling in CLI | Invalid inputs show helpful messages, no crashes |

### Phase 4: Integration & Verification

| Task ID | Description | Acceptance Criteria |
|---------|-------------|---------------------|
| T-014 | Run full CLI workflow test | Add 3 tasks, list them, complete one, update another, delete third |
| T-015 | Verify all 5 features work | Add, List, Update, Delete, Toggle all functional |
| T-016 | Verify error handling | Invalid IDs, empty inputs handled gracefully |
| T-017 | Clean up and final review | Code follows conventions, no debug statements |

## Quality Criteria

| Criterion | Verification Method |
|-----------|---------------------|
| No persistence beyond runtime | Inspect repository - only in-memory `dict` |
| Clean separation of concerns | Each layer has single responsibility |
| Deterministic behavior | No randomness, same inputs produce same outputs |
| Readable CLI interaction | Menu clear, prompts helpful, output formatted |
| Requirements traceable | Each FR maps to specific task(s) |

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Task ID collision | Data loss | Dictionary ensures unique keys; counter prevents reuse issues |
| Memory exhaustion | Crash | Python handles large dicts; reasonable limits not enforced |
| Input injection | Unexpected behavior | Input validation strips/sanitizes special characters |

## Out of Scope

- Testing frameworks beyond `unittest`
- File or database storage
- Web or API layers
- AI or automation features
- Performance optimization
- Internationalization
- Configuration files

## Next Steps

Run `/sp.tasks` to convert this plan into actionable, testable tasks for implementation.
