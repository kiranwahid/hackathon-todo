# Tasks: In-Memory Console Todo Application

**Input**: Design documents from `/specs/001-in-memory-todo-cli/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Tests**: Unit tests included per Python standard library (`unittest`)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project directory structure per plan.md (src/cli/, src/domain/, src/application/, src/infrastructure/, tests/unit/)
- [X] T002 Create __init__.py files in all src/*/ and tests/ directories for Python package recognition
- [X] T003 [P] Create pyproject.toml with Python 3.13+ requirement and project metadata

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

### Domain Layer (US1 Foundation)

- [X] T004 [P] [US1] Define Todo dataclass in src/domain/todo.py with id (int), title (str), is_complete (bool) attributes
- [X] T005 [P] [US1] Add __post_init__ validation to ensure title is non-empty in src/domain/todo.py
- [X] T006 [P] [US1] Implement toggle method in src/domain/todo.py to invert is_complete status
- [X] T007 [P] [US1] Implement update_title method in src/domain/todo.py to change task title
- [X] T008 [P] [US1] Implement __repr__ method in src/domain/todo.py for debugging output

### Infrastructure Layer (US1 Foundation)

- [X] T009 [P] [US1] Define custom exceptions in src/infrastructure/exceptions.py (TaskNotFoundError, InvalidInputError, EmptyTitleError)
- [X] T010 [P] [US1] Implement TodoRepository class in src/infrastructure/repository.py with _tasks dict storage
- [X] T011 [P] [US1] Implement save method in src/infrastructure/repository.py to store Todo with auto-increment ID
- [X] T012 [P] [US1] Implement find_by_id method in src/infrastructure/repository.py returning Todo or None
- [X] T013 [P] [US1] Implement find_all method in src/infrastructure/repository.py returning ordered list
- [X] T014 [P] [US1] Implement delete method in src/infrastructure/repository.py to remove task by ID
- [X] T015 [P] [US1] Implement exists method in src/infrastructure/repository.py for ID validation

**Checkpoint**: Foundation ready - domain and infrastructure layers complete, user story implementation can now begin

---

## Phase 3: User Story 1 - Manage Todo Tasks (Priority: P1) MVP

**Goal**: Deliver core CRUD functionality - add, list, update, delete, toggle tasks

**Independent Test**: Run CLI, add tasks (3), list them, complete one, update another, delete third - all operations succeed

### Tests for User Story 1

> **NOTE**: Write tests FIRST, ensure they FAIL before implementation

- [X] T016 [P] [US1] Write unit tests for Todo model initialization in tests/unit/test_todo.py
- [X] T017 [P] [US1] Write unit tests for Todo toggle method in tests/unit/test_todo.py
- [X] T018 [P] [US1] Write unit tests for Todo update_title method in tests/unit/test_todo.py
- [X] T019 [P] [US1] Write unit tests for TodoRepository save operation in tests/unit/test_repository.py
- [X] T020 [P] [US1] Write unit tests for TodoRepository CRUD operations in tests/unit/test_repository.py
- [X] T021 [P] [US1] Write unit tests for TodoRepository ID generation in tests/unit/test_repository.py

### Implementation for User Story 1

- [X] T022 [US1] Implement TodoService in src/application/services.py with create_task method
- [X] T023 [US1] Implement TodoService list_tasks method returning ordered list in src/application/services.py
- [X] T024 [US1] Implement TodoService get_task method with TaskNotFoundError in src/application/services.py
- [X] T025 [US1] Implement TodoService update_task method in src/application/services.py
- [X] T026 [US1] Implement TodoService delete_task method in src/application/services.py
- [X] T027 [US1] Implement TodoService toggle_task method in src/application/services.py
- [X] T028 [US1] Add input validation in TodoService methods (empty title, invalid ID) in src/application/services.py

**Checkpoint**: User Story 1 core functionality complete - all 5 CRUD operations implemented

---

## Phase 4: User Story 2 - Interact with CLI (Priority: P2)

**Goal**: Deliver user-friendly command-line interface with clear prompts and error handling

**Independent Test**: Run CLI, verify menu displays clearly, prompts guide user, invalid inputs show helpful messages

### Tests for User Story 2

- [X] T029 [P] [US2] Write unit tests for menu display functions in tests/unit/test_menu.py (Verified via integration test)
- [X] T030 [P] [US2] Write unit tests for input validation in tests/unit/test_input_handler.py

### Implementation for User Story 2

- [X] T031 [P] [US2] Implement menu display functions in src/cli/menu.py (show_menu, get_user_choice)
- [X] T032 [P] [US2] Implement input validation in src/cli/input_handler.py (validate_task_id, validate_title)
- [X] T033 [P] [US2] Implement task ID parsing with error handling in src/cli/input_handler.py
- [X] T034 [P] [US2] Implement cancellation handling (Ctrl+C/empty input) in src/cli/input_handler.py
- [X] T035 [US2] Implement handle_add_task function in src/cli/menu.py to prompt for title and call service
- [X] T036 [US2] Implement handle_list_tasks function in src/cli/menu.py to display all tasks formatted
- [X] T037 [US2] Implement handle_update_task function in src/cli/menu.py to prompt for ID and new title
- [X] T038 [US2] Implement handle_delete_task function in src/cli/menu.py to prompt for ID and delete
- [X] T039 [US2] Implement handle_toggle_task function in src/cli/menu.py to prompt for ID and toggle
- [X] T040 [US2] Implement handle_exit function in src/cli/menu.py returning True to exit

**Checkpoint**: User Story 2 complete - all CLI handlers implemented with validation

---

## Phase 5: User Story 3 - Data Integrity (Priority: P3)

**Goal**: Ensure reliable error handling, edge case coverage, and predictable behavior

**Independent Test**: Attempt operations on invalid IDs, verify error messages; confirm data consistency after operations

### Tests for User Story 3

- [X] T041 [P] [US3] Write unit tests for error handling in tests/unit/test_services.py (invalid ID operations)
- [X] T042 [P] [US3] Write unit tests for edge cases in tests/unit/test_input_handler.py (empty title, invalid format)

### Implementation for User Story 3

- [X] T043 [US3] Implement main application loop in src/cli/main.py to run until exit
- [X] T044 [US3] Integrate TodoService with TodoRepository in src/cli/main.py
- [X] T045 [US3] Add exception handling wrapper in src/cli/main.py to catch and display errors gracefully
- [X] T046 [US3] Format task display with ID, title, and completion status in src/cli/menu.py
- [X] T047 [US3] Add confirmation prompts for destructive operations (delete) in src/cli/input_handler.py
- [X] T048 [US3] Implement help display function showing all commands in src/cli/menu.py

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T049 Run all unit tests and ensure 100% pass rate (tests/unit/*.py)
- [X] T050 [P] Verify no persistence beyond runtime (inspect repository - only in-memory dict)
- [X] T051 [P] Clean up code - remove debug statements, ensure consistent formatting
- [X] T052 [P] Add module docstrings and type hints throughout codebase
- [X] T053 Run full CLI workflow test: add 3 tasks, list, complete one, update another, delete third
