export { getNearbyStops, getStopByQR, getStopById } from './stops';
export { getBusTracking, getLivePosition, getBusDetails, getAllBuses } from './buses';
export { planTrip, getCrowdHistory } from './planner';
export { getFavorites, saveFavorite, removeFavorite } from './favorites';

import request from './client';

export const getAlerts = () => request('/alerts');
export const getUser   = (userId) => request(`/users/${userId}`);