import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("internsync_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const saveAuth = (data) => {
    localStorage.setItem("internsync_token", data.token);
    localStorage.setItem("internsync_user", JSON.stringify(data));
    setUser(data);
  };

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    saveAuth(data);
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    saveAuth(data);
  };

  const logout = () => {
    localStorage.removeItem("internsync_token");
    localStorage.removeItem("internsync_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, setUser, login, register, logout, loading }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
