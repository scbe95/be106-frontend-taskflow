import { Routes, Route, Navigate, Outlet, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import LoginPage from "./auth/LoginPage";
import TasksListPage from "./tasks/TasksListPage";
import NewTaskPage from "./tasks/NewTaskPage";
import TaskDetailPage from "./tasks/TaskDetailPage";
import EditTaskPage from "./tasks/EditTaskPage";
import NotFoundPage from "./NotFoundPage";
import RegisterPage from "./auth/RegisterPage";
import ProfilePage from "./auth/ProfilePage";
import "./App.css";

function ProtectedRoute() {
  const { token, isChecking } = useAuth();

  if (isChecking) {
    return (
      <div className="app-loading" role="status" aria-live="polite">
        <div className="loader-dot" />
        <p>Warming up Taskflow Llama…</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function HomePage() {
  return (
    <div className="home-page">
      <h1>Taskflow Llama</h1>
      <p>Manage your tasks with a friendly llama-powered workflow.</p>
      <nav className="home-nav">
        <Link to="/register" className="home-link">Register</Link>
        <Link to="/login" className="home-link">Login</Link>
        <Link to="/tasks" className="home-link">Tasks</Link>
        <Link to="/profile" className="home-link">Profile</Link>
      </nav>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="app-root">
        <div className="app-shell">
          <div className="app-brand">
            <span className="app-logo">🦙</span>
            <span className="app-title">Taskflow Llama</span>
          </div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/tasks" element={<TasksListPage />} />
              <Route path="/tasks/:id" element={<TaskDetailPage />} />
              <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
              <Route path="/tasks/new" element={<NewTaskPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<div>Not found</div>} />
          </Routes>
          <footer className="app-footer">
            <small>organized with care by Taskflow Llama 🦙</small>
          </footer>
        </div>
      </div>
    </AuthProvider>
  );
}

export default App;
