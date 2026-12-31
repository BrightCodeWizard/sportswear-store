import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL}/auth`;
const AuthContext = createContext(null);

const getMe = (token) =>
  axios.get(`${API}/me/`, { headers: { Authorization: `Bearer ${token}` } });

async function restoreUser() {
  const access = localStorage.getItem("access");
  const refresh = localStorage.getItem("refresh");
  if (!access || !refresh) return null;
  try {
    return (await getMe(access)).data;
  } catch {
    // The access token has expired, so ask for a new one
    const { data } = await axios.post(`${API}/refresh/`, { refresh });
    localStorage.setItem("access", data.access);
    return (await getMe(data.access)).data;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    restoreUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  async function login(email, password) {
    const { data } = await axios.post(`${API}/login/`, { email, password });
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);
    setUser((await getMe(data.access)).data);
  }

  async function register(details) {
    await axios.post(`${API}/register/`, details);
    await login(details.email, details.password);
  }

  function logout() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);