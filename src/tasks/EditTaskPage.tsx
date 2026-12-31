import { useEffect, useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/apiFetch";
import { useAuth } from "../auth/AuthContext";

type Task = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
};

function EditTaskPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [completed, setCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    if (!id || !token) return;

    let isCancelled = false;

    async function loadTask() {
      setIsLoading(true);
      setError("");

      try {
        const data = await apiFetch<Task>(`/tasks/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!isCancelled) {
          setTitle(data.title);
          setDescription(data.description ?? "");
          setCompleted(data.completed);
        }
      } catch (err: any) {
        if (!isCancelled) {
          if (err && typeof err.status === "number") {
            if (err.status === 404) {
              setError("");
            } else {
              setError(err.message || "Failed to load task.");
            }
          } else {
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!id || !token || isSubmitting) return;

    setFormError("");
    setTitleError("");

    if (!title.trim()) {
      setTitleError("Title is required");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiFetch(`/tasks/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          completed,
        }),
      });

      navigate(`/tasks/${id}`);
    } catch (err: any) {
      if (err && err.status === 400) {
        setFormError(err.message || "Invalid task data.");
      } else {
        setFormError("Failed to update task. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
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

  if (!title && !description && !completed) {
    // crude way to show 404 for now
    return <div>Task not found.</div>;
  }

  return (
    <main>
      <h1>Edit task</h1>
      <form onSubmit={handleSubmit}>
      <p>
        <label>
          Title:
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        {titleError && <span style={{ color: "red" }}>{titleError}</span>}
      </p>
      <p>
        <label>
          Description:
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
      </p>
      <p>
        <label>
          <input
            type="checkbox"
            checked={completed}
            onChange={(event) => setCompleted(event.target.checked)}
          />
          Completed
        </label>
      </p>
      {formError && <p style={{ color: "red" }}>{formError}</p>}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save changes"}
      </button>
      <button type="button" onClick={() => navigate(-1)}>
        Cancel
      </button>
      </form>
    </main>
  );
}

export default EditTaskPage;
