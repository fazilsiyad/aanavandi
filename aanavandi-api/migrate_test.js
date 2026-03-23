const mysql = require('mysql2/promise');

async function test() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'faizi',
    database: 'aanavandi'
  });

  try {
    console.log('Testing minimal table creation...');
    await connection.query('DROP TABLE IF EXISTS test_table');
    await connection.query('CREATE TABLE test_table (id INT PRIMARY KEY, active TINYINT(1) NOT NULL DEFAULT 1)');
    console.log('Success!');
  } catch (err) {
    console.error('Failed:', err);
  } finally {
    await connection.end();
  }
}

test();
