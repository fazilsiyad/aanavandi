const mysql = require('mysql2/promise');

const schemaQueries = [
  "DROP DATABASE IF EXISTS aanavandi",
  "CREATE DATABASE aanavandi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
  "USE aanavandi",
  "CREATE TABLE routes (id INT AUTO_INCREMENT PRIMARY KEY, route_number VARCHAR(20) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, origin VARCHAR(80) NOT NULL, destination VARCHAR(80) NOT NULL, type ENUM('CITY','FAST','SUPERFAST','AC','METRO','INTERCITY') NOT NULL DEFAULT 'CITY', distance_km DECIMAL(6,2), active TINYINT(1) NOT NULL DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)",
  "CREATE TABLE buses (id INT AUTO_INCREMENT PRIMARY KEY, route_id INT NOT NULL, plate_number VARCHAR(20) NOT NULL UNIQUE, name VARCHAR(80), climate ENUM('NON_AC','AC','AC_PREMIUM') NOT NULL DEFAULT 'NON_AC', capacity INT NOT NULL DEFAULT 52, wifi TINYINT(1) NOT NULL DEFAULT 0, accessible TINYINT(1) NOT NULL DEFAULT 0, active TINYINT(1) NOT NULL DEFAULT 1, FOREIGN KEY (route_id) REFERENCES routes(id))",
  "CREATE TABLE stops (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, locality VARCHAR(80), latitude DECIMAL(10,7) NOT NULL, longitude DECIMAL(10,7) NOT NULL, qr_code VARCHAR(60) NOT NULL UNIQUE, has_shelter TINYINT(1) NOT NULL DEFAULT 1, has_kiosk TINYINT(1) NOT NULL DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)",
  "CREATE TABLE route_stops (id INT AUTO_INCREMENT PRIMARY KEY, route_id INT NOT NULL, stop_id INT NOT NULL, stop_order INT NOT NULL, FOREIGN KEY (route_id) REFERENCES routes(id), FOREIGN KEY (stop_id) REFERENCES stops(id), UNIQUE KEY uq_route_stop (route_id, stop_id))",
  "CREATE TABLE schedules (id INT AUTO_INCREMENT PRIMARY KEY, bus_id INT NOT NULL, stop_id INT NOT NULL, scheduled_time TIME NOT NULL, day_of_week SET('MON','TUE','WED','THU','FRI','SAT','SUN') NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI,SAT,SUN', FOREIGN KEY (bus_id) REFERENCES buses(id), FOREIGN KEY (stop_id) REFERENCES stops(id))",
  "CREATE TABLE live_positions (id INT AUTO_INCREMENT PRIMARY KEY, bus_id INT NOT NULL, latitude DECIMAL(10,7) NOT NULL, longitude DECIMAL(10,7) NOT NULL, speed_kmh DECIMAL(5,1) DEFAULT 0, heading DECIMAL(5,1) DEFAULT 0, delay_minutes INT DEFAULT 0, next_stop_id INT, eta_minutes INT, recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (bus_id) REFERENCES buses(id), FOREIGN KEY (next_stop_id) REFERENCES stops(id))",
  "CREATE TABLE crowd_logs (id INT AUTO_INCREMENT PRIMARY KEY, bus_id INT NOT NULL, route_id INT NOT NULL, crowd_level ENUM('LOW','MID','HEAVY') NOT NULL, occupancy_pct INT NOT NULL DEFAULT 0, logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, day_of_week TINYINT NOT NULL, hour_of_day TINYINT NOT NULL, FOREIGN KEY (bus_id) REFERENCES buses(id), FOREIGN KEY (route_id) REFERENCES routes(id))",
  "CREATE TABLE fares (id INT AUTO_INCREMENT PRIMARY KEY, route_id INT NOT NULL, from_stop_id INT NOT NULL, to_stop_id INT NOT NULL, adult_fare DECIMAL(8,2) NOT NULL, child_fare DECIMAL(8,2) NOT NULL, FOREIGN KEY (route_id) REFERENCES routes(id), FOREIGN KEY (from_stop_id) REFERENCES stops(id), FOREIGN KEY (to_stop_id) REFERENCES stops(id))",
  "CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL, phone VARCHAR(15) UNIQUE, home_locality VARCHAR(80), co2_saved_kg DECIMAL(8,2) DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)",
  "CREATE TABLE favorites (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, bus_id INT NOT NULL, notify TINYINT(1) NOT NULL DEFAULT 1, FOREIGN KEY (user_id) REFERENCES users(id), FOREIGN KEY (bus_id) REFERENCES buses(id), UNIQUE KEY uq_user_bus (user_id, bus_id))",
  "CREATE TABLE alerts (id INT AUTO_INCREMENT PRIMARY KEY, route_id INT, title VARCHAR(120) NOT NULL, message TEXT NOT NULL, severity ENUM('INFO','WARNING','CRITICAL') DEFAULT 'INFO', active TINYINT(1) NOT NULL DEFAULT 1, starts_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, ends_at TIMESTAMP NULL, FOREIGN KEY (route_id) REFERENCES routes(id))"
];

const seedQueries = [
  "INSERT INTO routes (id, route_number, name, origin, destination, type, distance_km) VALUES (1, 'AC-102', 'East Fort – Medical College', 'East Fort', 'Medical College', 'AC', 8.4), (2, 'KL-24', 'East Fort – Medical College (City)', 'East Fort', 'Medical College', 'CITY', 8.4), (3, 'KS-120', 'Kochi – Trivandrum Fast', 'Kochi Vyttila', 'Trivandrum Central', 'FAST', 220.0), (4, 'M-45', 'Vazhuthacaud Circular', 'Vazhuthacaud', 'Vazhuthacaud', 'CITY', 18.0), (5, 'TP-1', 'Technopark Express', 'East Fort', 'Technopark Phase III', 'FAST', 14.2), (6, 'K-10', 'Coastal Link', 'East Fort', 'Kovalam Beach', 'CITY', 16.0), (7, 'V-2', 'Heritage Circuit', 'East Fort', 'Varkala Cliff', 'CITY', 55.0), (8, 'IC-55', 'Intercity Express', 'Trivandrum Central', 'Kochi Vyttila', 'INTERCITY', 218.0), (9, 'FT-11', 'FastTrack 11', 'Thampanoor', 'Kochi Vyttila', 'SUPERFAST', 215.0), (10, 'METRO', 'Trivandrum Metro Link', 'East Fort Central', 'Technopark', 'METRO', 8.8), (11, 'KL-01', 'East Fort – Kazhakkoottam', 'East Fort', 'Kazhakkoottam', 'FAST', 13.6)",
  "INSERT INTO stops (id, name, locality, latitude, longitude, qr_code, has_shelter, has_kiosk) VALUES (1, 'East Fort Central', 'Trivandrum District', 8.4875351, 76.9525188, 'EASTFORT-01', 1, 1), (2, 'Palayam', 'Trivandrum District', 8.5009438, 76.9538200, 'PALAYAM-01', 1, 0), (3, 'Pattom', 'Trivandrum District', 8.5198000, 76.9440000, 'PATTOM-01', 1, 0), (4, 'Kesavadasapuram', 'Trivandrum District', 8.5278000, 76.9350000, 'KESAV-01', 1, 0), (5, 'Kazhakkoottam', 'Trivandrum District', 8.5685000, 76.8713000, 'KAZHAK-01', 1, 1), (6, 'Technopark Phase III', 'Trivandrum District', 8.5598000, 76.8801000, 'TECHNO-01', 1, 0), (7, 'Medical College', 'Trivandrum District', 8.5237000, 76.9289000, 'MEDCOL-01', 1, 1), (8, 'Vazhuthacaud', 'Trivandrum District', 8.5050000, 76.9575000, 'VAZHU-01', 1, 0), (9, 'Thampanoor', 'Trivandrum District', 8.4908000, 76.9530000, 'THAMP-01', 1, 1), (10, 'Kovalam Beach', 'Trivandrum District', 8.3999000, 76.9822000, 'KOVALAM-01', 1, 0), (11, 'Varkala Cliff', 'Varkala', 8.7336000, 76.7166000, 'VARKALA-01', 0, 0), (12, 'Kochi Vyttila Hub', 'Ernakulam District', 9.9672000, 76.3165000, 'VYTTILA-01', 1, 1), (13, 'Trivandrum Central', 'Trivandrum District', 8.4872000, 76.9526000, 'TRIVCEN-01', 1, 1)",
  "INSERT INTO buses (route_id, plate_number, name, climate, capacity, wifi, accessible) VALUES (1, 'KL-01-AB-1001', 'AC Express 102', 'AC', 48, 1, 1), (2, 'KL-01-CB-4022', 'City Bus KL-24', 'NON_AC', 52, 0, 0), (3, 'KL-05-KS-1200', 'Kerala Fast KS-120', 'AC_PREMIUM', 48, 1, 1), (4, 'KL-01-M4500', 'Circular M-45', 'NON_AC', 52, 0, 0), (5, 'KL-01-TP-0001', 'Technopark Express', 'AC', 48, 0, 1), (6, 'KL-01-K1000', 'Coastal Link K-10', 'NON_AC', 52, 0, 0), (7, 'KL-01-V2000', 'Heritage Circuit V-2', 'NON_AC', 52, 0, 0), (8, 'KL-05-IC-5500', 'Intercity Express', 'AC', 48, 1, 1), (9, 'KL-05-FT-1100', 'FastTrack 11', 'AC', 48, 0, 0), (10, 'KL-MET-0001', 'Metro Link', 'AC_PREMIUM', 60, 1, 1), (11, 'KL-01-CB-4023', 'KL-01 Express', 'AC_PREMIUM', 48, 1, 1)",
  "INSERT INTO route_stops (route_id, stop_id, stop_order) VALUES (11, 1, 1),(11, 2, 2),(11, 3, 3),(11, 4, 4),(11, 5, 5), (5, 1, 1),(5, 3, 2),(5, 5, 3),(5, 6, 4), (1, 1, 1),(1, 2, 2),(1, 7, 3), (6, 1, 1),(6, 10, 2)",
  "INSERT INTO schedules (bus_id, stop_id, scheduled_time) VALUES (11, 1, '06:00:00'),(11, 1, '08:45:00'),(11, 1, '09:30:00'),(11, 2, '08:57:00'),(11, 2, '09:32:00'),(11, 3, '10:15:00'),(11, 5, '10:45:00'),(5, 1, '07:00:00'),(5, 1, '08:00:00'),(5, 1, '09:00:00'),(1, 1, '07:15:00'),(1, 1, '08:15:00'),(6, 1, '06:30:00'),(6, 1, '08:30:00')",
  "INSERT INTO live_positions (bus_id, latitude, longitude, speed_kmh, delay_minutes, next_stop_id, eta_minutes) VALUES (11, 8.4921000, 76.9531000, 58.0, 0, 2, 12), (5, 8.4902000, 76.9527000, 35.0, 2, 1, 3), (6, 8.4450000, 76.9680000, 48.0, 0, 10, 12), (1, 8.5090000, 76.9510000, 42.0, 0, 7, 8)",
  "INSERT INTO users (name, phone, home_locality, co2_saved_kg) VALUES ('Trivandrum Navigator', '9876543210', 'Thampanoor, Trivandrum', 12.40), ('Arun Kumar', '9876500001', 'Kazhakkoottam', 8.20), ('Priya Nair', '9876500002', 'Palayam', 22.70)",
  "INSERT INTO favorites (user_id, bus_id, notify) VALUES (1, 5, 1), (1, 4, 1), (2, 11, 1)",
  "INSERT INTO alerts (title, message, severity, active) VALUES ('East Fort area delays', 'Routes via East Fort may face slight delays.', 'WARNING', 1), ('Technopark Express delay', 'TP-1 running 2 minutes behind schedule.', 'INFO', 1)"
];

async function migrate() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'faizi',
    multipleStatements: false
  });

  try {
    for (const q of schemaQueries) {
      console.log('Executing:', q.substring(0, 50) + '...');
      await connection.query(q);
    }
    await connection.query('USE aanavandi');
    for (const q of seedQueries) {
      console.log('Seeding:', q.substring(0, 50) + '...');
      await connection.query(q);
    }
    console.log('Migration successful!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await connection.end();
  }
}

migrate();
