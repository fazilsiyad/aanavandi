import request from './client';

export const getFavorites = (userId) =>
  request(`/users/${userId}/favorites`);

export const saveFavorite = (userId, busId, notify = true) =>
  request(`/users/${userId}/favorites`, {
    method: 'POST',
    body: JSON.stringify({ bus_id: busId, notify: notify ? 1 : 0 }),
  });

export const removeFavorite = (userId, busId) =>
  request(`/users/${userId}/favorites/${busId}`, { method: 'DELETE' });