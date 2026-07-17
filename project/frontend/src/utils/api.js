import axios from 'axios';
import showToast from './showToast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true
});

api.interceptors.response.use(
  (res) => {
    if (!res.config?.skipToast && !res.config?.skipSuccessToast) {
      showToast(res)
    }
    
    return res
  },
  (err) => {
    if (err.config?.skipToast || err.config?.skipFailureToast) {
      return Promise.reject(err)
    }
    
    showToast(err.response)
    return Promise.reject(err)
  }
)

export default api;