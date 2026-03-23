import request from './client';

export const planTrip = (fromQR, toQR, date) => {
  const dateParam = date ? `&date=${date}` : '';
  return request(`/plan?from=${fromQR}&to=${toQR}${dateParam}`);
};

export const getCrowdHistory = (routeId) =>
  request(`/crowd/history/${routeId}`);