import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;
const api = axios.create({ baseURL: API_URL });

// Attach the access token to every request
api.interceptors.request.use((config) => {
  const access = localStorage.getItem("access");
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

// If the access token has expired, get a new one and try once more
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const refresh = localStorage.getItem("refresh");
    if (error.response?.status !== 401 || !refresh || request.retried) throw error;
    request.retried = true;
    const { data } = await axios.post(`${API_URL}/auth/refresh/`, { refresh });
    localStorage.setItem("access", data.access);
    return api(request);
  }
);

export default api;