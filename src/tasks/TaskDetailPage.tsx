import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/apiFetch";
import { useAuth } from "../auth/AuthContext";

type Task = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
};

function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!id || !token) return;

    let isCancelled = false;

    async function loadTask() {
      setIsLoading(true);
      setError("");
      setTask(null);

      try {
        const data = await apiFetch<Task>(`/tasks/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!isCancelled) {
          setTask(data);
        }
      } catch (err: any) {
        if (!isCancelled) {
          if (err && typeof err.status === "number") {
            if (err.status === 404) {
              // 404: task not found
              setTask(null);
              setError("");
            } else {
              // other HTTP error
              setError(err.message || "Failed to load task.");
            }
          } else {
            // network/offline or unexpected error shape
            setError(
              "Network error. Please check your connection and try again."
            );
          }
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadTask();

    return () => {
      isCancelled = true;
    };
  }, [id, token]);

  async function handleDelete() {
    if (!task || !id || !token || isDeleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await apiFetch<null>(`/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // on success (204 No Content), go back to list
      navigate("/tasks");
    } catch (err: any) {
      // we'll refine this for 403 vs others
      if (err && typeof err.status === "number") {
        setError(err.message || "Failed to delete task.");
      } else {
        setError("Network error while deleting. Please try again.");
      }
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <div>Loading task...</div>;
  }

  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  // no error, not loading, but no task -> 404
  if (!task) {
    return <div>Task not found.</div>;
  }

  return (
    <main>
      <h1>Task detail</h1>
      <p>
        <strong>Title:</strong> {task.title}
      </p>
      <p>
        <strong>Description:</strong>{" "}
        {task.description || "No description"}
      </p>
      <p>
        <strong>Status:</strong>{" "}
        {task.completed ? "Completed" : "Not completed"}
      </p>

      <p>
        <button
          type="button"
          onClick={() => navigate(`/tasks/${task.id}/edit`)}
        >
          Edit task
        </button>
      </p>

      <button onClick={handleDelete} disabled={isDeleting}>
        {isDeleting ? "Deleting..." : "Delete task"}
      </button>
    </main>
  );
}

export default TaskDetailPage;