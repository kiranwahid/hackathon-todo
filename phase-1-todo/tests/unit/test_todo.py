import unittest
from src.domain.todo import Todo

class TestTodo(unittest.TestCase):
    def test_todo_initialization(self):
        todo = Todo(id=1, title="Test Task")
        self.assertEqual(todo.id, 1)
        self.assertEqual(todo.title, "Test Task")
        self.assertFalse(todo.is_complete)

    def test_todo_initialization_with_status(self):
        todo = Todo(id=1, title="Test Task", is_complete=True)
        self.assertTrue(todo.is_complete)

    def test_todo_empty_title_raises_error(self):
        with self.assertRaises(ValueError):
            Todo(id=1, title="")
        with self.assertRaises(ValueError):
            Todo(id=1, title="   ")

    def test_todo_toggle(self):
        todo = Todo(id=1, title="Test Task")
        todo.toggle()
        self.assertTrue(todo.is_complete)
        todo.toggle()
        self.assertFalse(todo.is_complete)

    def test_todo_update_title(self):
        todo = Todo(id=1, title="Old Title")
        todo.update_title("New Title")
        self.assertEqual(todo.title, "New Title")

    def test_todo_update_title_empty_raises_error(self):
        todo = Todo(id=1, title="Title")
        with self.assertRaises(ValueError):
            todo.update_title("")

if __name__ == '__main__':
    unittest.main()
