import { API_BASE_URL } from '../constants/config';

const request = async (path, options = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('API request failed:', err.message);
    throw err;
  }
};

export default request;