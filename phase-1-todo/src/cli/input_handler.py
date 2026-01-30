from src.infrastructure.exceptions import InvalidInputError

def validate_task_id(input_str: str) -> int:
    if not input_str or not input_str.strip():
        raise InvalidInputError("Task ID cannot be empty")

    try:
        task_id = int(input_str.strip())
        if task_id <= 0:
            raise InvalidInputError("Task ID must be a positive integer")
        return task_id
    except ValueError:
        raise InvalidInputError("Invalid ID format. Please enter a number")

def validate_title(input_str: str) -> str:
    title = input_str.strip()
    if not title:
        raise InvalidInputError("Title cannot be empty")
    return title

def get_confirmed_action(prompt: str) -> bool:
    try:
        choice = input(f"{prompt} (y/n): ").strip().lower()
        return choice == 'y'
    except EOFError:
        return False
    except KeyboardInterrupt:
        return False
