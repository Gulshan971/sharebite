import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setAuthToken } from "../services/apiClient";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("sharebite_access_token");
    if (!token) { setLoading(false); return; }
    setAuthToken(token);
    api.me().then(setUser).catch(() => { setAuthToken(""); setUser(null); }).finally(() => setLoading(false));
  }, []);
  const authenticate = async (kind, payload) => {
    const result = kind === "register" ? await api.register(payload) : await api.login(payload);
    setAuthToken(result.access_token);
    setUser(result.user);
    return result.user;
  };
  const logout = () => { setAuthToken(""); setUser(null); };
  const value = useMemo(() => ({ user, loading, authenticate, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
