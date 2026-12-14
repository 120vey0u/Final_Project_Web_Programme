import axios from "axios";

export const API_BASE_URL = "http://localhost:8081";

axios.defaults.withCredentials = true;

let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default async function fetchModel(url) {
  const response = await axios.get(`${API_BASE_URL}${url}`);
  return response.data;
}
