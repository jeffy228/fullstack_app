import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:8000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // Fetch tasks on first load
  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/tasks/`);
        if (!res.ok) {
          console.error("Failed to fetch tasks", res.status);
          return;
        }
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error("Error fetching tasks", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim(), completed: false }),
      });

      if (!res.ok) {
        console.error("Failed to create task", res.status);
        return;
      }

      const created = await res.json();
      setTasks((prev) => [...prev, created]);
      setNewTitle("");
    } catch (err) {
      console.error("Error creating task", err);
    }
  };

  const toggleTask = async (task) => {
    // optimistic UI is possible, but let’s keep it simple for now
    setBusyId(task.id);
    try {
      const res = await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          completed: !task.completed,
        }),
      });

      if (!res.ok) {
        console.error("Failed to update task", res.status);
        return;
      }

      const updated = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
    } catch (err) {
      console.error("Error updating task", err);
    } finally {
      setBusyId(null);
    }
  };

  const deleteTask = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "DELETE",
      });

      if (!res.ok && res.status !== 204) {
        console.error("Failed to delete task", res.status);
        return;
      }

      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Error deleting task", err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1 className="title">Taskforge</h1>
        <p className="subtitle">A tiny full-stack app you actually built.</p>

        <form onSubmit={addTask} className="task-form">
          <input
            type="text"
            placeholder="New task..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="task-input"
          />
          <button type="submit" className="primary-button">
            Add
          </button>
        </form>

        {loading ? (
          <p className="status-text">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="status-text">No tasks yet. Add one above.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-item">
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                    disabled={busyId === task.id}
                  />
                  <span
                    className={
                      task.completed ? "task-title completed" : "task-title"
                    }
                  >
                    {task.title}
                  </span>
                </label>
                <button
                  className="delete-button"
                  onClick={() => deleteTask(task.id)}
                  disabled={busyId === task.id}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
