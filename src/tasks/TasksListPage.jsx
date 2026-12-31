import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiFetch";
import { useAuth } from "../auth/AuthContext";
import { Link } from "react-router-dom";

function TasksListPage() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks(currentPage = 1) {
    setIsLoading(true);
    setError("");

    try {
      const data = await apiFetch(`/tasks?page=${currentPage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(data.items);
      setPage(data.page);
      setPages(data.pages);
    } catch (err) {
      setError(err.message || "Failed to load tasks.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadTasks(1);
    }
  }, [token]);

  if (isLoading) {
    return <div>Loading tasks...</div>;
  }

  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => loadTasks(page)}>Retry</button>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div>
        <p>No tasks yet.</p>
        <button onClick={() => loadTasks(1)}>Reload</button>
      </div>
    );
  }

  return (
    <main>
      <h1>Your tasks</h1>
      <p>
        <Link to="/tasks/new">New task</Link>
      </p>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            #{task.id} -{" "}
            <Link to={`/tasks/${task.id}`}>
              {task.title}
              </Link>{" "}
              {task.completed ? " (done" : ""}
          </li>
        ))}
      </ul>
      <div>
        <button
          onClick={() => loadTasks(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button
          onClick={() => loadTasks(page + 1)}
          disabled={page >= pages}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default TasksListPage;
