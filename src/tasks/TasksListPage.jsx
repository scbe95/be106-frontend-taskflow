import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiFetch";
import { useAuth } from "../auth/AuthContext";
import { Link, useSearchParams } from "react-router-dom";

function TasksListPage() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get("page");
  const page = pageParam ? Math.max(1, Number(pageParam) || 1) : 1;
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks(targetPage = 1) {
    const safePage = Math.max(1, targetPage || 1);
    setIsLoading(true);
    setError("");

    try {
      const data = await apiFetch(`/tasks?page=${safePage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const apiPage = data.page;
      const totalPages = data.pages;

      // if we asked for a page that comes back empty and isn't the first page,
      // step back to the previous page
      if (data.items.length === 0 && apiPage > 1) {
        const previousPage = apiPage - 1;
        setSearchParams({ page: String(previousPage) });
        return; // let the effect re-run loadTasks with the new page
      }

      setTasks(data.items);
      setPages(totalPages);
      // reflect actual page from API, but keep URL in sync
      setSearchParams({ page: String(apiPage) });
    } catch (err) {
      setError(err.message || "Failed to load tasks.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadTasks(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  if (isLoading) {
    return (
      <div className="tasks-loading" role="status" aria-live="polite">
        <div className="loader-dot" />
        <p>Loading your tasks…</p>
      </div>
    );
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
