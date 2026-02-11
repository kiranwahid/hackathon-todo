from src.domain.todo import Todo

class TodoRepository:
    def __init__(self) -> None:
        self._tasks: dict[int, Todo] = {}
        self._next_id: int = 1

    def save(self, todo: Todo) -> None:
        if todo.id is None:
            todo.id = self._next_id
            self._next_id += 1
        self._tasks[todo.id] = todo

    def find_by_id(self, task_id: int) -> Todo | None:
        return self._tasks.get(task_id)

    def find_all(self) -> list[Todo]:
        return sorted(self._tasks.values(), key=lambda x: x.id)

    def delete(self, task_id: int) -> None:
        if task_id in self._tasks:
            del self._tasks[task_id]

    def exists(self, task_id: int) -> bool:
        return task_id in self._tasks

    def get_next_id(self) -> int:
        return self._next_id
