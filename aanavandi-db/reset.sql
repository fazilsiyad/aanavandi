-- AANAVANDI — reset.sql
-- Drops and recreates the database. USE WITH CAUTION.
-- mysql -u root -p < reset.sql

DROP DATABASE IF EXISTS aanavandi;
-- Then re-run schema.sql and seed.sql
SELECT 'Database dropped. Now run schema.sql then seed.sql' AS next_step;