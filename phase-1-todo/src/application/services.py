from src.domain.todo import Todo
from src.infrastructure.repository import TodoRepository
from src.infrastructure.exceptions import TaskNotFoundError, EmptyTitleError

class TodoService:
    def __init__(self, repository: TodoRepository) -> None:
        self.repository = repository

    def create_task(self, title: str) -> Todo:
        if not title or not title.strip():
            raise EmptyTitleError()
        todo = Todo(id=None, title=title.strip())
        self.repository.save(todo)
        return todo

    def list_tasks(self) -> list[Todo]:
        return self.repository.find_all()

    def get_task(self, task_id: int) -> Todo:
        todo = self.repository.find_by_id(task_id)
        if todo is None:
            raise TaskNotFoundError(task_id)
        return todo

    def update_task(self, task_id: int, new_title: str) -> Todo:
        if not new_title or not new_title.strip():
            raise EmptyTitleError()
        todo = self.get_task(task_id)
        todo.update_title(new_title.strip())
        self.repository.save(todo)
        return todo

    def delete_task(self, task_id: int) -> None:
        if not self.repository.exists(task_id):
            raise TaskNotFoundError(task_id)
        self.repository.delete(task_id)

    def toggle_task(self, task_id: int) -> Todo:
        todo = self.get_task(task_id)
        todo.toggle()
        self.repository.save(todo)
        return todo
