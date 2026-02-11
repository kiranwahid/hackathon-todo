class TaskNotFoundError(Exception):
    """Raised when a task with a specific ID is not found."""
    def __init__(self, task_id: int):
        super().__init__(f"Task with ID {task_id} not found")

class InvalidInputError(Exception):
    """Raised when user input is invalid."""
    pass

class EmptyTitleError(Exception):
    """Raised when a task title is empty."""
    def __init__(self):
        super().__init__("Task title cannot be empty")
