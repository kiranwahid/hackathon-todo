from src.application.services import TodoService
from src.cli.input_handler import validate_task_id, validate_title, get_confirmed_action
from src.infrastructure.exceptions import TaskNotFoundError, InvalidInputError, EmptyTitleError

def show_menu() -> None:
    print("\n--- TODO MENU ---")
    print("1. Add Task")
    print("2. List Tasks")
    print("3. Update Task Title")
    print("4. Toggle Task Completion")
    print("5. Delete Task")
    print("6. Exit")

def get_user_choice() -> str:
    try:
        return input("\nSelect an option (1-6): ").strip()
    except (EOFError, KeyboardInterrupt):
        return "6"

def handle_add_task(service: TodoService) -> None:
    try:
        title_input = input("Enter task title: ")
        title = validate_title(title_input)
        task = service.create_task(title)
        print(f"Success: Task added with ID {task.id}")
    except (InvalidInputError, EmptyTitleError) as e:
        print(f"Error: {e}")
    except (EOFError, KeyboardInterrupt):
        print("\nOperation cancelled.")

def handle_list_tasks(service: TodoService) -> None:
    tasks = service.list_tasks()
    if not tasks:
        print("No tasks found.")
        return

    print("\nYOUR TASKS:")
    print(f"{'ID':<4} {'Status':<12} {'Title'}")
    print("-" * 30)
    for task in tasks:
        status = "[X] Done" if task.is_complete else "[ ] Todo"
        print(f"{task.id:<4} {status:<12} {task.title}")

def handle_update_task(service: TodoService) -> None:
    try:
        id_input = input("Enter task ID to update: ")
        task_id = validate_task_id(id_input)

        new_title_input = input("Enter new title: ")
        new_title = validate_title(new_title_input)

        service.update_task(task_id, new_title)
        print("Success: Task updated.")
    except (TaskNotFoundError, InvalidInputError, EmptyTitleError) as e:
        print(f"Error: {e}")
    except (EOFError, KeyboardInterrupt):
        print("\nOperation cancelled.")

def handle_toggle_task(service: TodoService) -> None:
    try:
        id_input = input("Enter task ID to toggle: ")
        task_id = validate_task_id(id_input)

        task = service.toggle_task(task_id)
        status = "Done" if task.is_complete else "Todo"
        print(f"Success: Task {task_id} is now {status}.")
    except (TaskNotFoundError, InvalidInputError) as e:
        print(f"Error: {e}")
    except (EOFError, KeyboardInterrupt):
        print("\nOperation cancelled.")

def handle_delete_task(service: TodoService) -> None:
    try:
        id_input = input("Enter task ID to delete: ")
        task_id = validate_task_id(id_input)

        if get_confirmed_action(f"Are you sure you want to delete task {task_id}?"):
            service.delete_task(task_id)
            print("Success: Task deleted.")
        else:
            print("Action cancelled.")
    except (TaskNotFoundError, InvalidInputError) as e:
        print(f"Error: {e}")
    except (EOFError, KeyboardInterrupt):
        print("\nOperation cancelled.")

def handle_exit() -> bool:
    print("Exiting. Goodbye!")
    return True
