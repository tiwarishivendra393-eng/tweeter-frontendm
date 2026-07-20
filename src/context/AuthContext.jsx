import { createContext, useContext, useState, useEffect, useCallback } from "react";
import * as authApi from "../api/auth.api";
import { disconnectSocket } from "../hooks/useSocket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.getMe();
      setUser(res.data.user);
    } catch {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const res = await authApi.login({
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password, username) => {
    const res = await authApi.register({
      name: name.trim(),
      username: String(username || "")
        .trim()
        .toLowerCase()
        .replace(/^@+/, ""),
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    disconnectSocket();
    setUser(null);
  }, []);

  const applyAuthSession = useCallback((token, nextUser) => {
    localStorage.setItem("token", token);
    setUser(nextUser);
    return nextUser;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, loadUser, applyAuthSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
