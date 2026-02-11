import unittest
from unittest.mock import patch
import io
import sys
from src.cli.main import main

class TestMainIntegration(unittest.TestCase):
    @patch('builtins.input')
    @patch('sys.stdout', new_callable=io.StringIO)
    def test_full_workflow(self, mock_stdout, mock_input):
        # Scenario: Add 2 tasks, list them, toggle one, update one, delete one, exit
        # Inputs:
        # 1. Add "Task A"
        # 2. Add "Task B"
        # 3. List
        # 4. Toggle Task 1
        # 5. Update Task 2 to "Updated Task B"
        # 6. Delete Task 1 (Confirm 'y')
        # 7. List
        # 8. Exit
        mock_input.side_effect = [
            "1", "Task A",
            "1", "Task B",
            "2",
            "4", "1",
            "3", "2", "Updated Task B",
            "5", "1", "y",
            "2",
            "6"
        ]

        main()

        output = mock_stdout.getvalue()

        # Verify successes
        self.assertIn("Task added with ID 1", output)
        self.assertIn("Task added with ID 2", output)
        self.assertIn("Task A", output)
        self.assertIn("Task B", output)
        self.assertIn("Task 1 is now Done", output)
        self.assertIn("Task updated", output)
        self.assertIn("Task deleted", output)
        self.assertIn("Updated Task B", output)
        self.assertNotIn("Task A", output.split("YOUR TASKS:")[-1]) # Task A should be gone in last list
        self.assertIn("Exiting. Goodbye!", output)

if __name__ == '__main__':
    unittest.main()
