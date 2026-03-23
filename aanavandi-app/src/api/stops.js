import request from './client';

export const getNearbyStops = (lat, lng, radius = 1000) =>
  request(`/stops/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);

export const getStopByQR = (qrCode) =>
  request(`/stops/qr/${qrCode}`);

export const getStopById = (stopId) =>
  request(`/stops/${stopId}`);