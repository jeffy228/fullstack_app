from typing import List, Optional
from .models import Task, TaskCreate

# In-memory store for now
_tasks: List[Task] = []
_next_id: int = 1


def list_tasks() -> List[Task]:
    return _tasks


def get_task(task_id: int) -> Optional[Task]:
    return next((t for t in _tasks if t.id == task_id), None)


def create_task(task_data: TaskCreate) -> Task:
    global _next_id
    task = Task(id=_next_id, **task_data.dict())
    _tasks.append(task)
    _next_id += 1
    return task


def update_task(task_id: int, task_data: TaskCreate) -> Optional[Task]:
    task = get_task(task_id)
    if task is None:
        return None
    task.title = task_data.title
    task.completed = task_data.completed
    return task


def delete_task(task_id: int) -> bool:
    global _tasks
    before = len(_tasks)
    _tasks = [t for t in _tasks if t.id != task_id]
    return len(_tasks) < before
