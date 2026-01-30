import unittest
from src.domain.todo import Todo
from src.infrastructure.repository import TodoRepository

class TestRepository(unittest.TestCase):
    def setUp(self):
        self.repository = TodoRepository()

    def test_save_and_find_by_id(self):
        todo = Todo(id=None, title="Test Task")
        self.repository.save(todo)
        self.assertEqual(todo.id, 1)

        found = self.repository.find_by_id(1)
        self.assertIsNotNone(found)
        self.assertEqual(found.title, "Test Task")

    def test_find_all(self):
        self.repository.save(Todo(id=None, title="Task 1"))
        self.repository.save(Todo(id=None, title="Task 2"))

        tasks = self.repository.find_all()
        self.assertEqual(len(tasks), 2)
        self.assertEqual(tasks[0].title, "Task 1")
        self.assertEqual(tasks[1].title, "Task 2")

    def test_delete(self):
        todo = Todo(id=None, title="To Delete")
        self.repository.save(todo)
        task_id = todo.id

        self.assertTrue(self.repository.exists(task_id))
        self.repository.delete(task_id)
        self.assertFalse(self.repository.exists(task_id))
        self.assertIsNone(self.repository.find_by_id(task_id))

    def test_exists(self):
        self.assertFalse(self.repository.exists(99))
        todo = Todo(id=None, title="Exist Test")
        self.repository.save(todo)
        self.assertTrue(self.repository.exists(todo.id))

    def test_id_generation(self):
        t1 = Todo(id=None, title="T1")
        t2 = Todo(id=None, title="T2")
        self.repository.save(t1)
        self.repository.save(t2)
        self.assertEqual(t1.id, 1)
        self.assertEqual(t2.id, 2)

if __name__ == '__main__':
    unittest.main()
