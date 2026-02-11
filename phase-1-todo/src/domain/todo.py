from dataclasses import dataclass, field

@dataclass
class Todo:
    id: int
    title: str
    is_complete: bool = False

    def __post_init__(self):
        if not self.title or not self.title.strip():
            raise ValueError("Title cannot be empty")

    def toggle(self) -> None:
        self.is_complete = not self.is_complete

    def update_title(self, new_title: str) -> None:
        if not new_title or not new_title.strip():
            raise ValueError("Title cannot be empty")
        self.title = new_title

    def __repr__(self) -> str:
        status = "Completed" if self.is_complete else "Incomplete"
        return f"Todo(id={self.id}, title='{self.title}', status={status})"
