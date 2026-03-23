import request from './client';

export const getBusTracking = (busId) =>
  request(`/tracking/${busId}`);

export const getLivePosition = (busId) =>
  request(`/tracking/${busId}`);

export const getBusDetails = (busId) =>
  request(`/buses/${busId}`);

export const getAllBuses = () =>
  request('/buses');