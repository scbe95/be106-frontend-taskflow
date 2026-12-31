import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/apiFetch";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("authToken"));
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  const navigate = useNavigate();

  // on mount: if we have a token, try to load profile
  useEffect(() => {
    async function loadProfile() {
      if (!token) {
        setIsChecking(false);
        return;
      }

      try {
        const me = await apiFetch("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(me);
      } catch (err) {
        // bad token → clear
        localStorage.removeItem("authToken");
        setToken(null);
        setUser(null);
      } finally {
        setIsChecking(false);
      }
    }

    loadProfile();
  }, [token]);

  function loginSuccess(newToken, userData) {
    localStorage.setItem("authToken", newToken);
    setToken(newToken);
    setUser(userData);
    navigate("/tasks", { replace: true });
  }

  function logout() {
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
    navigate("/login", { replace: true });
  }

  const value = { token, user, isChecking, loginSuccess, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}