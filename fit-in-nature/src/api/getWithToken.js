import toast from 'react-hot-toast';

// Wrapper around fetch to include JWT token in Authorization header
export async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('jwt') || sessionStorage.getItem('jwt');

  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Auto logout on 401 (invalid auth)
  if (response.status === 401) {
    localStorage.removeItem('jwt');
    sessionStorage.removeItem('jwt');

    toast.error('Your session has expired. Please log in again.');

    window.location.href = '/login'; // force redirect
  }

  return response;
}
