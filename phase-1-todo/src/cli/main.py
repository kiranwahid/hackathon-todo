import sys
from src.infrastructure.repository import TodoRepository
from src.application.services import TodoService
from src.cli.menu import (
    show_menu, get_user_choice, handle_add_task, handle_list_tasks,
    handle_update_task, handle_toggle_task, handle_delete_task, handle_exit
)

def main():
    
    """Main entry point for the Todo application."""
    repository = TodoRepository()
    service = TodoService(repository)

    print("Welcome to the In-Memory Todo Application!")

    while True:
        try:
            show_menu()
            choice = get_user_choice()

            if choice == "1":
                handle_add_task(service)
            elif choice == "2":
                handle_list_tasks(service)
            elif choice == "3":
                handle_update_task(service)
            elif choice == "4":
                handle_toggle_task(service)
            elif choice == "5":
                handle_delete_task(service)
            elif choice == "6":
                if handle_exit():
                    break
            else:
                print("Invalid choice. Please select 1-6.")

        except Exception as e:
            print(f"An unexpected error occurred: {e}")
            # In a real app we might log this, but here we just keep the loop going
            continue

if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        print("\nApplication terminated. Goodbye!")
        sys.exit(0)
