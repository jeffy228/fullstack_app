from typing import List
from fastapi import APIRouter, HTTPException

from .. import db
from ..models import Task, TaskCreate

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=List[Task])
def list_tasks():
    return db.list_tasks()


@router.get("/{task_id}", response_model=Task)
def get_task(task_id: int):
    task = db.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.post("/", response_model=Task, status_code=201)
def create_task(task: TaskCreate):
    return db.create_task(task)


@router.put("/{task_id}", response_model=Task)
def update_task(task_id: int, task: TaskCreate):
    updated = db.update_task(task_id, task)
    if updated is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return updated


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int):
    deleted = db.delete_task(task_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")
