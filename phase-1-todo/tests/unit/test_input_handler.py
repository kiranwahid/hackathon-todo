import unittest
from src.cli.input_handler import validate_task_id, validate_title
from src.infrastructure.exceptions import InvalidInputError

class TestInputHandler(unittest.TestCase):
    def test_validate_task_id_success(self):
        self.assertEqual(validate_task_id("1"), 1)
        self.assertEqual(validate_task_id(" 42 "), 42)

    def test_validate_task_id_invalid_format(self):
        with self.assertRaises(InvalidInputError):
            validate_task_id("abc")
        with self.assertRaises(InvalidInputError):
            validate_task_id("1.5")

    def test_validate_task_id_non_positive(self):
        with self.assertRaises(InvalidInputError):
            validate_task_id("0")
        with self.assertRaises(InvalidInputError):
            validate_task_id("-1")

    def test_validate_task_id_empty(self):
        with self.assertRaises(InvalidInputError):
            validate_task_id("")
        with self.assertRaises(InvalidInputError):
            validate_task_id("   ")

    def test_validate_title_success(self):
        self.assertEqual(validate_title("My Task"), "My Task")
        self.assertEqual(validate_title("  Spaced Task  "), "Spaced Task")

    def test_validate_title_empty(self):
        with self.assertRaises(InvalidInputError):
            validate_title("")
        with self.assertRaises(InvalidInputError):
            validate_title("   ")

if __name__ == '__main__':
    unittest.main()
