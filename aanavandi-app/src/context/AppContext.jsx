import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { getUser }      from '../api/index';
import { getFavorites } from '../api/favorites';
import { getAlerts }    from '../api/index';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const USER_ID = 1;
  const [location,  setLocation]  = useState(null);
  const [user,      setUser]      = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [alerts,    setAlerts]    = useState([]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);
      }
      try {
        const [u, f, a] = await Promise.all([
          getUser(USER_ID), getFavorites(USER_ID), getAlerts(),
        ]);
        setUser(u);
        setFavorites(f.favorites || []);
        setAlerts(a.alerts || []);
      } catch (e) { console.warn('Context load error:', e.message); }
    })();
  }, []);

  const refreshFavorites = async () => {
    const f = await getFavorites(USER_ID);
    setFavorites(f.favorites || []);
  };

  return (
    <AppContext.Provider value={{ USER_ID, location, user, favorites, alerts, refreshFavorites }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);