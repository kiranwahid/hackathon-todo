import unittest
from src.domain.todo import Todo
from src.infrastructure.repository import TodoRepository
from src.infrastructure.exceptions import TaskNotFoundError, EmptyTitleError
from src.application.services import TodoService

class TestTodoService(unittest.TestCase):
    def setUp(self):
        self.repository = TodoRepository()
        self.service = TodoService(self.repository)

    def test_create_task(self):
        todo = self.service.create_task("New Task")
        self.assertEqual(todo.title, "New Task")
        self.assertEqual(todo.id, 1)

    def test_create_task_empty_title(self):
        with self.assertRaises(EmptyTitleError):
            self.service.create_task("")
        with self.assertRaises(EmptyTitleError):
            self.service.create_task("   ")

    def test_list_tasks(self):
        self.service.create_task("Task 1")
        self.service.create_task("Task 2")
        tasks = self.service.list_tasks()
        self.assertEqual(len(tasks), 2)

    def test_get_task_success(self):
        todo = self.service.create_task("Task")
        found = self.service.get_task(todo.id)
        self.assertEqual(found.id, todo.id)

    def test_get_task_not_found(self):
        with self.assertRaises(TaskNotFoundError):
            self.service.get_task(999)

    def test_update_task(self):
        todo = self.service.create_task("Old Title")
        updated = self.service.update_task(todo.id, "New Title")
        self.assertEqual(updated.title, "New Title")

    def test_delete_task(self):
        todo = self.service.create_task("To Delete")
        self.service.delete_task(todo.id)
        self.assertEqual(len(self.service.list_tasks()), 0)

    def test_toggle_task(self):
        todo = self.service.create_task("Toggle Me")
        self.assertFalse(todo.is_complete)
        self.service.toggle_task(todo.id)
        self.assertTrue(todo.is_complete)

if __name__ == '__main__':
    unittest.main()
