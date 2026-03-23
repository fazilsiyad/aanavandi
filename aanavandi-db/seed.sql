-- ============================================================
--  AANAVANDI — seed.sql
--  Real Kerala route names, Trivandrum GPS coordinates
--  Run after schema.sql:  mysql -u root -p aanavandi < seed.sql
-- ============================================================

USE aanavandi;

-- ── ROUTES ───────────────────────────────────────────────────
INSERT INTO routes (route_number, name, origin, destination, type, distance_km) VALUES
('AC-102',  'East Fort – Medical College',        'East Fort',         'Medical College',    'AC',         8.4),
('KL-24',   'East Fort – Medical College (City)', 'East Fort',         'Medical College',    'CITY',       8.4),
('KS-120',  'Kochi – Trivandrum Fast',            'Kochi Vyttila',     'Trivandrum Central', 'FAST',      220.0),
('M-45',    'Vazhuthacaud Circular',              'Vazhuthacaud',      'Vazhuthacaud',       'CITY',       18.0),
('TP-1',    'Technopark Express',                 'East Fort',         'Technopark Phase III','FAST',      14.2),
('K-10',    'Coastal Link',                       'East Fort',         'Kovalam Beach',      'CITY',       16.0),
('V-2',     'Heritage Circuit',                   'East Fort',         'Varkala Cliff',      'CITY',       55.0),
('IC-55',   'Intercity Express',                  'Trivandrum Central','Kochi Vyttila',      'INTERCITY', 218.0),
('FT-11',   'FastTrack 11',                       'Thampanoor',        'Kochi Vyttila',      'SUPERFAST', 215.0),
('METRO',   'Trivandrum Metro Link',              'East Fort Central', 'Technopark',         'METRO',      8.8),
('KL-01',   'East Fort – Kazhakkoottam',          'East Fort',         'Kazhakkoottam',      'FAST',      13.6);

-- ── STOPS ────────────────────────────────────────────────────
INSERT INTO stops (name, locality, latitude, longitude, qr_code, has_shelter, has_kiosk) VALUES
('East Fort Central',     'Trivandrum District',  8.4875351, 76.9525188, 'EASTFORT-01',    1, 1),
('Palayam',               'Trivandrum District',  8.5009438, 76.9538200, 'PALAYAM-01',     1, 0),
('Pattom',                'Trivandrum District',  8.5198000, 76.9440000, 'PATTOM-01',      1, 0),
('Kesavadasapuram',       'Trivandrum District',  8.5278000, 76.9350000, 'KESAV-01',       1, 0),
('Kazhakkoottam',         'Trivandrum District',  8.5685000, 76.8713000, 'KAZHAK-01',      1, 1),
('Technopark Phase III',  'Trivandrum District',  8.5598000, 76.8801000, 'TECHNO-01',      1, 0),
('Medical College',       'Trivandrum District',  8.5237000, 76.9289000, 'MEDCOL-01',      1, 1),
('Vazhuthacaud',          'Trivandrum District',  8.5050000, 76.9575000, 'VAZHU-01',       1, 0),
('Thampanoor',            'Trivandrum District',  8.4908000, 76.9530000, 'THAMP-01',       1, 1),
('Kovalam Beach',         'Trivandrum District',  8.3999000, 76.9822000, 'KOVALAM-01',     1, 0),
('Varkala Cliff',         'Varkala',              8.7336000, 76.7166000, 'VARKALA-01',     0, 0),
('Kochi Vyttila Hub',     'Ernakulam District',   9.9672000, 76.3165000, 'VYTTILA-01',     1, 1),
('Trivandrum Central',    'Trivandrum District',  8.4872000, 76.9526000, 'TRIVCEN-01',     1, 1);

-- ── BUSES ────────────────────────────────────────────────────
INSERT INTO buses (route_id, plate_number, name, climate, capacity, wifi, accessible) VALUES
(1,  'KL-01-AB-1001', 'AC Express 102',       'AC',         48, 1, 1),
(2,  'KL-01-CB-4022', 'City Bus KL-24',       'NON_AC',     52, 0, 0),
(3,  'KL-05-KS-1200', 'Kerala Fast KS-120',   'AC_PREMIUM', 48, 1, 1),
(4,  'KL-01-M4500',   'Circular M-45',        'NON_AC',     52, 0, 0),
(5,  'KL-01-TP-0001', 'Technopark Express',   'FAST',       48, 0, 1),
(6,  'KL-01-K1000',   'Coastal Link K-10',    'NON_AC',     52, 0, 0),
(7,  'KL-01-V2000',   'Heritage Circuit V-2', 'NON_AC',     52, 0, 0),
(8,  'KL-05-IC-5500', 'Intercity Express',    'AC',         48, 1, 1),
(9,  'KL-05-FT-1100', 'FastTrack 11',         'AC',         48, 0, 0),
(10, 'KL-MET-0001',   'Metro Link',           'AC_PREMIUM', 60, 1, 1),
(11, 'KL-01-CB-4023', 'KL-01 Express',        'AC_PREMIUM', 48, 1, 1);

-- ── ROUTE_STOPS ───────────────────────────────────────────────
-- KL-01 (route_id=11): East Fort → Palayam → Pattom → Kesavadasapuram → Kazhakkoottam
INSERT INTO route_stops (route_id, stop_id, stop_order) VALUES
(11, 1, 1),(11, 2, 2),(11, 3, 3),(11, 4, 4),(11, 5, 5);

-- TP-1 (route_id=5): East Fort → Pattom → Kazhakkoottam → Technopark
INSERT INTO route_stops (route_id, stop_id, stop_order) VALUES
(5,  1, 1),(5,  3, 2),(5,  5, 3),(5,  6, 4);

-- AC-102 (route_id=1): East Fort → Palayam → Medical College
INSERT INTO route_stops (route_id, stop_id, stop_order) VALUES
(1,  1, 1),(1,  2, 2),(1,  7, 3);

-- K-10 (route_id=6): East Fort → Kovalam Beach
INSERT INTO route_stops (route_id, stop_id, stop_order) VALUES
(6,  1, 1),(6, 10, 2);

-- ── SCHEDULES (KL-01 bus_id=11 through East Fort stop_id=1) ──
INSERT INTO schedules (bus_id, stop_id, scheduled_time) VALUES
(11, 1, '06:00:00'),(11, 1, '06:45:00'),(11, 1, '07:30:00'),
(11, 1, '08:00:00'),(11, 1, '08:45:00'),(11, 1, '09:30:00'),
(11, 1, '10:15:00'),(11, 1, '11:00:00'),(11, 1, '11:45:00'),
(11, 1, '12:30:00'),(11, 1, '13:15:00'),(11, 1, '14:00:00'),
(11, 1, '15:00:00'),(11, 1, '16:00:00'),(11, 1, '17:00:00'),
(11, 1, '18:00:00'),(11, 1, '19:00:00'),(11, 1, '20:00:00'),
-- Palayam stop
(11, 2, '06:12:00'),(11, 2, '06:57:00'),(11, 2, '07:42:00'),
(11, 2, '08:57:00'),(11, 2, '09:32:00'),(11, 2, '10:27:00'),
-- Pattom
(11, 3, '06:24:00'),(11, 3, '09:09:00'),(11, 3, '10:15:00'),
-- Kazhakkoottam
(11, 5, '06:45:00'),(11, 5, '09:30:00'),(11, 5, '10:45:00');

-- TP-1 schedules (bus_id=5)
INSERT INTO schedules (bus_id, stop_id, scheduled_time) VALUES
(5, 1, '07:00:00'),(5, 1, '08:00:00'),(5, 1, '09:00:00'),
(5, 1, '10:00:00'),(5, 1, '11:00:00'),(5, 1, '16:00:00'),
(5, 1, '17:00:00'),(5, 1, '18:00:00');

-- AC-102 schedules (bus_id=1)
INSERT INTO schedules (bus_id, stop_id, scheduled_time) VALUES
(1, 1, '07:15:00'),(1, 1, '08:15:00'),(1, 1, '09:15:00'),
(1, 1, '10:30:00'),(1, 1, '12:00:00'),(1, 1, '14:00:00'),
(1, 1, '16:30:00'),(1, 1, '18:30:00');

-- K-10 schedules (bus_id=6)
INSERT INTO schedules (bus_id, stop_id, scheduled_time) VALUES
(6, 1, '06:30:00'),(6, 1, '08:30:00'),(6, 1, '10:30:00'),
(6, 1, '12:30:00'),(6, 1, '15:00:00'),(6, 1, '17:30:00');

-- ── LIVE_POSITIONS ────────────────────────────────────────────
-- bus KL-01 (id=11) currently between East Fort and Palayam
INSERT INTO live_positions (bus_id, latitude, longitude, speed_kmh, heading, delay_minutes, next_stop_id, eta_minutes) VALUES
(11, 8.4921000, 76.9531000, 58.0, 12.0,  0,  2, 12),
(5,  8.4902000, 76.9527000, 35.0, 15.0,  2,  1,  3),
(6,  8.4450000, 76.9680000, 48.0, 175.0, 0, 10, 12),
(1,  8.5090000, 76.9510000, 42.0,  10.0, 0,  7,  8),
(8,  9.2100000, 76.5500000, 80.0,  90.0, 5, 12, 45);

-- ── CROWD_LOGS (7 days of history, realistic Kerala patterns) ─
-- Pattern: morning peak 7-9am (HEAVY), midday (LOW), evening peak 5-7pm (HEAVY)

-- Helper: generate logs for bus 11 (KL-01) for past 7 days
-- Monday through Sunday, key hours
INSERT INTO crowd_logs (bus_id, route_id, crowd_level, occupancy_pct, day_of_week, hour_of_day, logged_at) VALUES
-- Monday (day 1)
(11, 11, 'HEAVY', 92, 1, 8,  DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 11, 'HEAVY', 88, 1, 9,  DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 11, 'MID',   55, 1, 12, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 11, 'LOW',   30, 1, 14, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 11, 'HEAVY', 90, 1, 17, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 11, 'HEAVY', 85, 1, 18, DATE_SUB(NOW(), INTERVAL 6 DAY)),
-- Tuesday (day 2)
(11, 11, 'HEAVY', 95, 2, 8,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(11, 11, 'HEAVY', 91, 2, 9,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(11, 11, 'MID',   60, 2, 12, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(11, 11, 'LOW',   25, 2, 14, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(11, 11, 'HEAVY', 93, 2, 17, DATE_SUB(NOW(), INTERVAL 5 DAY)),
-- Wednesday (day 3)
(11, 11, 'HEAVY', 89, 3, 8,  DATE_SUB(NOW(), INTERVAL 4 DAY)),
(11, 11, 'MID',   65, 3, 12, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(11, 11, 'LOW',   20, 3, 15, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(11, 11, 'HEAVY', 88, 3, 18, DATE_SUB(NOW(), INTERVAL 4 DAY)),
-- Thursday
(11, 11, 'HEAVY', 87, 4, 8,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(11, 11, 'MID',   50, 4, 13, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(11, 11, 'HEAVY', 91, 4, 17, DATE_SUB(NOW(), INTERVAL 3 DAY)),
-- Friday (busiest)
(11, 11, 'HEAVY', 98, 5, 8,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 11, 'HEAVY', 95, 5, 9,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 11, 'MID',   70, 5, 13, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 11, 'HEAVY', 96, 5, 17, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 11, 'HEAVY', 94, 5, 18, DATE_SUB(NOW(), INTERVAL 2 DAY)),
-- Saturday
(11, 11, 'MID',   65, 6, 10, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(11, 11, 'MID',   58, 6, 13, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(11, 11, 'LOW',   35, 6, 16, DATE_SUB(NOW(), INTERVAL 1 DAY)),
-- Sunday
(11, 11, 'LOW',   28, 0, 10, NOW()),
(11, 11, 'LOW',   22, 0, 14, NOW()),
(11, 11, 'MID',   48, 0, 17, NOW());

-- Crowd logs for TP-1 (bus_id=5, route_id=5)
INSERT INTO crowd_logs (bus_id, route_id, crowd_level, occupancy_pct, day_of_week, hour_of_day, logged_at) VALUES
(5, 5, 'HEAVY', 95, 1, 8,  DATE_SUB(NOW(), INTERVAL 6 DAY)),
(5, 5, 'HEAVY', 90, 2, 8,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 5, 'LOW',   20, 6, 10, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 5, 'MID',   55, 3, 12, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(5, 5, 'HEAVY', 88, 5, 17, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Current crowd for live buses
INSERT INTO crowd_logs (bus_id, route_id, crowd_level, occupancy_pct, day_of_week, hour_of_day) VALUES
(11, 11, 'MID',   55, DAYOFWEEK(NOW())-1, HOUR(NOW())),
(5,  5,  'HEAVY', 92, DAYOFWEEK(NOW())-1, HOUR(NOW())),
(6,  6,  'LOW',   18, DAYOFWEEK(NOW())-1, HOUR(NOW())),
(1,  1,  'LOW',   22, DAYOFWEEK(NOW())-1, HOUR(NOW()));

-- ── FARES ─────────────────────────────────────────────────────
INSERT INTO fares (route_id, from_stop_id, to_stop_id, adult_fare, child_fare) VALUES
(11, 1, 2,   15.00,  8.00),   -- East Fort → Palayam
(11, 1, 3,   20.00, 10.00),   -- East Fort → Pattom
(11, 1, 4,   25.00, 13.00),   -- East Fort → Kesavadasapuram
(11, 1, 5,  340.00, 170.00),  -- East Fort → Kazhakkoottam (as shown in screenshots)
(5,  1, 6,   60.00,  30.00),  -- East Fort → Technopark
(1,  1, 7,   30.00,  15.00),  -- East Fort → Medical College
(6,  1, 10,  50.00,  25.00),  -- East Fort → Kovalam Beach
(3,  9, 12, 450.00, 225.00);  -- Thampanoor → Vyttila (long route)

-- ── USERS ─────────────────────────────────────────────────────
INSERT INTO users (name, phone, home_locality, co2_saved_kg) VALUES
('Trivandrum Navigator', '9876543210', 'Thampanoor, Trivandrum', 12.40),
('Arun Kumar',           '9876500001', 'Kazhakkoottam',          8.20),
('Priya Nair',           '9876500002', 'Palayam',                22.70);

-- ── FAVORITES ─────────────────────────────────────────────────
INSERT INTO favorites (user_id, bus_id, notify) VALUES
(1, 5,  1),   -- user 1 loves Technopark Express
(1, 4,  1),   -- user 1 loves M-45
(2, 11, 1),   -- user 2 loves KL-01
(3, 1,  0);   -- user 3 saved AC-102, no notifications

-- ── ALERTS ────────────────────────────────────────────────────
INSERT INTO alerts (route_id, title, message, severity, active) VALUES
(NULL, 'East Fort area delays',
  'Routes via East Fort may experience slight delays due to the ceremonial parade.',
  'WARNING', 1),
(5, 'Technopark Express running 2 mins late',
  'TP-1 Technopark Express is running approximately 2 minutes behind schedule today.',
  'INFO', 1),
(NULL, 'Holiday schedule on Sunday',
  'All city buses will operate on Sunday schedule. Reduced frequency after 8 PM.',
  'INFO', 1);

-- Done! Run: node server.js to start the API
SELECT 'Aanavandi seed data loaded successfully!' AS status;
SELECT COUNT(*) AS routes_loaded   FROM routes;
SELECT COUNT(*) AS stops_loaded    FROM stops;
SELECT COUNT(*) AS buses_loaded    FROM buses;
SELECT COUNT(*) AS schedules_count FROM schedules;
SELECT COUNT(*) AS crowd_logs      FROM crowd_logs;
