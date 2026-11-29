import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Axios instance with automatic token injection
export const apiClient = axios.create({
  baseURL: BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwttokenuser');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

/**
 * Universal login for Admin, Teacher, and Student
 */
export async function loginUser({ email, password, institutionCode }) {
  try {
    const response = await apiClient.post('/api/v1/user/login', {
      email,
      password,
      institutionCode
    });

    const data = response.data;
    if (data.token) {
      const expirationTime = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem('jwttokenuser', data.token);
      localStorage.setItem('tokenExpiration', expirationTime);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userId', data.userId);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      if (data.institution) {
        localStorage.setItem('institution', JSON.stringify(data.institution));
      }
    }

    return data;
  } catch (error) {
    throw error?.response?.data || { success: false, errorMessage: error.message };
  }
}

/**
 * Register a new Institution and Admin
 */
export async function registerInstitution(payload) {
  try {
    const response = await apiClient.post('/api/v1/user/register-institution', payload);
    const data = response.data;
    if (data.token) {
      const expirationTime = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem('jwttokenuser', data.token);
      localStorage.setItem('tokenExpiration', expirationTime);
      localStorage.setItem('role', 'admin');
      localStorage.setItem('userId', data.user?._id);
      if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
      if (data.user?.institution) localStorage.setItem('institution', JSON.stringify(data.user.institution));
    }
    return data;
  } catch (error) {
    throw error?.response?.data || { success: false, errorMessage: error.message };
  }
}

/**
 * Legacy Teacher Registration
 */
export async function registerUser({ name, email, password, confirmPassword, role, institutionCode }) {
  try {
    const response = await apiClient.post('/api/v1/user/register', {
      name,
      email,
      password,
      confirmPassword,
      role,
      institutionCode
    });
    return response.data;
  } catch (error) {
    throw error?.response?.data || { success: false, errorMessage: error.message };
  }
}

/**
 * Fetch current user profile with institution context
 */
export async function getMe() {
  try {
    const response = await apiClient.get('/api/v1/user/me');
    return response.data;
  } catch (error) {
    throw error?.response?.data || { success: false, errorMessage: error.message };
  }
}
