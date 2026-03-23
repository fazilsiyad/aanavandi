USE aanavandi;

CREATE TABLE IF NOT EXISTS buses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  plate_number VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(80),
  climate VARCHAR(20) NOT NULL DEFAULT 'NON_AC',
  capacity INT NOT NULL DEFAULT 52,
  wifi TINYINT(1) NOT NULL DEFAULT 0,
  accessible TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE IF NOT EXISTS schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bus_id INT NOT NULL,
  stop_id INT NOT NULL,
  scheduled_time TIME NOT NULL,
  FOREIGN KEY (bus_id) REFERENCES buses(id),
  FOREIGN KEY (stop_id) REFERENCES stops(id)
);

CREATE TABLE IF NOT EXISTS live_positions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bus_id INT NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  speed_kmh DECIMAL(5,1) DEFAULT 0,
  delay_minutes INT DEFAULT 0,
  next_stop_id INT,
  eta_minutes INT,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(id)
);

CREATE TABLE IF NOT EXISTS crowd_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bus_id INT NOT NULL,
  route_id INT NOT NULL,
  crowd_level VARCHAR(10) NOT NULL DEFAULT 'LOW',
  occupancy_pct INT NOT NULL DEFAULT 0,
  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  day_of_week TINYINT NOT NULL,
  hour_of_day TINYINT NOT NULL,
  FOREIGN KEY (bus_id) REFERENCES buses(id),
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  bus_id INT NOT NULL,
  notify TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (bus_id) REFERENCES buses(id),
  UNIQUE KEY uq_user_bus (user_id, bus_id)
);

INSERT INTO buses (route_id,plate_number,name,climate,capacity,wifi,accessible) VALUES
(1,'KL-01-AB-1001','AC Express 102','AC',48,1,1),
(2,'KL-01-CB-4022','City Bus KL-24','NON_AC',52,0,0),
(3,'KL-05-KS-1200','Kerala Fast KS-120','AC_PREMIUM',48,1,1),
(4,'KL-01-M4500','Circular M-45','NON_AC',52,0,0),
(5,'KL-01-TP-0001','Technopark Express','AC',48,0,1),
(6,'KL-01-K1000','Coastal Link K-10','NON_AC',52,0,0),
(7,'KL-01-V2000','Heritage Circuit V-2','NON_AC',52,0,0),
(8,'KL-05-IC-5500','Intercity Express','AC',48,1,1),
(9,'KL-05-FT-1100','FastTrack 11','AC',48,0,0),
(10,'KL-MET-0001','Metro Link','AC_PREMIUM',60,1,1),
(11,'KL-01-CB-4023','KL-01 Express','AC_PREMIUM',48,1,1);

INSERT INTO route_stops (route_id,stop_id,stop_order) VALUES
(11,1,1),(11,2,2),(11,3,3),(11,4,4),(11,5,5),
(5,1,1),(5,3,2),(5,5,3),(5,6,4),
(1,1,1),(1,2,2),(1,7,3),
(6,1,1),(6,10,2);

INSERT INTO schedules (bus_id,stop_id,scheduled_time) VALUES
(11,1,'06:00:00'),(11,1,'08:45:00'),(11,1,'09:30:00'),
(11,2,'08:57:00'),(11,2,'09:32:00'),
(11,3,'10:15:00'),(11,5,'10:45:00'),
(5,1,'07:00:00'),(5,1,'08:00:00'),(5,1,'09:00:00'),
(1,1,'07:15:00'),(1,1,'08:15:00'),
(6,1,'06:30:00'),(6,1,'08:30:00');

INSERT INTO live_positions (bus_id,latitude,longitude,speed_kmh,delay_minutes,next_stop_id,eta_minutes) VALUES
(11,8.4921000,76.9531000,58.0,0,2,12),
(5,8.4902000,76.9527000,35.0,2,1,3),
(6,8.4450000,76.9680000,48.0,0,10,12),
(1,8.5090000,76.9510000,42.0,0,7,8);

INSERT INTO crowd_logs (bus_id,route_id,crowd_level,occupancy_pct,day_of_week,hour_of_day,logged_at) VALUES
(11,11,'HEAVY',92,1,8,DATE_SUB(NOW(),INTERVAL 6 DAY)),
(11,11,'MID',55,1,12,DATE_SUB(NOW(),INTERVAL 6 DAY)),
(11,11,'LOW',30,1,14,DATE_SUB(NOW(),INTERVAL 6 DAY)),
(11,11,'HEAVY',95,2,8,DATE_SUB(NOW(),INTERVAL 5 DAY)),
(11,11,'HEAVY',89,3,8,DATE_SUB(NOW(),INTERVAL 4 DAY)),
(11,11,'HEAVY',87,4,8,DATE_SUB(NOW(),INTERVAL 3 DAY)),
(11,11,'HEAVY',98,5,8,DATE_SUB(NOW(),INTERVAL 2 DAY)),
(11,11,'MID',65,6,10,DATE_SUB(NOW(),INTERVAL 1 DAY)),
(11,11,'LOW',28,0,10,NOW()),
(5,5,'HEAVY',95,1,8,DATE_SUB(NOW(),INTERVAL 6 DAY)),
(5,5,'LOW',20,6,10,DATE_SUB(NOW(),INTERVAL 1 DAY)),
(11,11,'MID',55,DAYOFWEEK(NOW())-1,HOUR(NOW()),NOW()),
(5,5,'HEAVY',92,DAYOFWEEK(NOW())-1,HOUR(NOW()),NOW()),
(6,6,'LOW',18,DAYOFWEEK(NOW())-1,HOUR(NOW()),NOW());

INSERT INTO fares (route_id,from_stop_id,to_stop_id,adult_fare,child_fare) VALUES
(11,1,2,15.00,8.00),(11,1,3,20.00,10.00),
(11,1,4,25.00,13.00),(11,1,5,340.00,170.00),
(5,1,6,60.00,30.00),(1,1,7,30.00,15.00),(6,1,10,50.00,25.00);

INSERT INTO users (name,phone,home_locality,co2_saved_kg) VALUES
('Trivandrum Navigator','9876543210','Thampanoor, Trivandrum',12.40),
('Arun Kumar','9876500001','Kazhakkoottam',8.20),
('Priya Nair','9876500002','Palayam',22.70);

INSERT INTO favorites (user_id,bus_id,notify) VALUES (1,5,1),(1,4,1),(2,11,1);

INSERT INTO alerts (title,message,severity,active) VALUES
('East Fort area delays','Routes via East Fort may face slight delays.','WARNING',1),
('Technopark Express delay','TP-1 running 2 minutes behind schedule.','INFO',1);

SHOW TABLES;
SELECT COUNT(*) AS buses FROM buses;
SELECT COUNT(*) AS stops FROM stops;