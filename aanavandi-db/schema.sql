-- ============================================================
--  AANAVANDI — schema.sql
--  Run this first: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS aanavandi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aanavandi;

-- ── 1. ROUTES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS routes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  route_number  VARCHAR(20)  NOT NULL UNIQUE,   -- e.g. "KL-01", "AC-102"
  name          VARCHAR(120) NOT NULL,           -- "East Fort – Kazhakkoottam"
  origin        VARCHAR(80)  NOT NULL,
  destination   VARCHAR(80)  NOT NULL,
  type          ENUM('CITY','FAST','SUPERFAST','AC','METRO','INTERCITY') NOT NULL DEFAULT 'CITY',
  distance_km   DECIMAL(6,2),
  active        TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── 2. BUSES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS buses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  route_id      INT          NOT NULL,
  plate_number  VARCHAR(20)  NOT NULL UNIQUE,   -- "KL-01-CB-4022"
  name          VARCHAR(80),                    -- "Technopark Express"
  climate       ENUM('NON_AC','AC','AC_PREMIUM') NOT NULL DEFAULT 'NON_AC',
  capacity      INT          NOT NULL DEFAULT 52,
  wifi          TINYINT(1)   NOT NULL DEFAULT 0,
  accessible    TINYINT(1)   NOT NULL DEFAULT 0,
  active        TINYINT(1)   NOT NULL DEFAULT 1,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

-- ── 3. STOPS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stops (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  locality      VARCHAR(80),                    -- "Trivandrum District"
  latitude      DECIMAL(10,7) NOT NULL,
  longitude     DECIMAL(10,7) NOT NULL,
  qr_code       VARCHAR(60)  NOT NULL UNIQUE,   -- "EASTFORT-01"
  has_shelter   TINYINT(1)   NOT NULL DEFAULT 1,
  has_kiosk     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── 4. ROUTE_STOPS (which stops a route serves, in order) ────
CREATE TABLE IF NOT EXISTS route_stops (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  route_id      INT NOT NULL,
  stop_id       INT NOT NULL,
  stop_order    INT NOT NULL,                   -- 1 = first stop
  FOREIGN KEY (route_id) REFERENCES routes(id),
  FOREIGN KEY (stop_id)  REFERENCES stops(id),
  UNIQUE KEY uq_route_stop (route_id, stop_id)
);

-- ── 5. SCHEDULES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schedules (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  bus_id          INT          NOT NULL,
  stop_id         INT          NOT NULL,
  scheduled_time  TIME         NOT NULL,        -- "08:45:00"
  day_of_week     SET('MON','TUE','WED','THU','FRI','SAT','SUN') NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI,SAT,SUN',
  FOREIGN KEY (bus_id) REFERENCES buses(id),
  FOREIGN KEY (stop_id) REFERENCES stops(id)
);

-- ── 6. LIVE_POSITIONS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS live_positions (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  bus_id          INT           NOT NULL,
  latitude        DECIMAL(10,7) NOT NULL,
  longitude       DECIMAL(10,7) NOT NULL,
  speed_kmh       DECIMAL(5,1)  DEFAULT 0,
  heading         DECIMAL(5,1)  DEFAULT 0,      -- degrees 0-360
  delay_minutes   INT           DEFAULT 0,       -- negative = early
  next_stop_id    INT,
  eta_minutes     INT,
  recorded_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id)       REFERENCES buses(id),
  FOREIGN KEY (next_stop_id) REFERENCES stops(id)
);

-- ── 7. CROWD_LOGS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS crowd_logs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  bus_id        INT  NOT NULL,
  route_id      INT  NOT NULL,
  crowd_level   ENUM('LOW','MID','HEAVY') NOT NULL,
  occupancy_pct INT  NOT NULL DEFAULT 0,        -- 0-100
  logged_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  day_of_week   TINYINT NOT NULL,               -- 0=Sun … 6=Sat
  hour_of_day   TINYINT NOT NULL,               -- 0-23
  FOREIGN KEY (bus_id)  REFERENCES buses(id),
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

-- ── 8. FARES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fares (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  route_id      INT             NOT NULL,
  from_stop_id  INT             NOT NULL,
  to_stop_id    INT             NOT NULL,
  adult_fare    DECIMAL(8,2)    NOT NULL,
  child_fare    DECIMAL(8,2)    NOT NULL,
  FOREIGN KEY (route_id)      REFERENCES routes(id),
  FOREIGN KEY (from_stop_id)  REFERENCES stops(id),
  FOREIGN KEY (to_stop_id)    REFERENCES stops(id)
);

-- ── 9. USERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)   NOT NULL,
  phone         VARCHAR(15)   UNIQUE,
  home_locality VARCHAR(80),
  co2_saved_kg  DECIMAL(8,2)  DEFAULT 0,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ── 10. FAVORITES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  bus_id        INT NOT NULL,
  notify        TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (bus_id)  REFERENCES buses(id),
  UNIQUE KEY uq_user_bus (user_id, bus_id)
);

-- ── 11. ALERTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  route_id      INT,                            -- NULL = city-wide
  title         VARCHAR(120) NOT NULL,
  message       TEXT         NOT NULL,
  severity      ENUM('INFO','WARNING','CRITICAL') DEFAULT 'INFO',
  active        TINYINT(1)   NOT NULL DEFAULT 1,
  starts_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  ends_at       TIMESTAMP    NULL,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

-- Done! Now run seed.sql
