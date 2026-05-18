require('dotenv').config();
const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.query('SELECT user_ID, password FROM User', async (err, results) => {
  if (err) {
    console.error(err);
    db.end();
    return;
  }

  try {
    for (const row of results) {
      const hashedPassword = await bcrypt.hash(row.password, 10);

      await new Promise((resolve, reject) => {
        db.query(
          'UPDATE User SET password = ? WHERE user_ID = ?',
          [hashedPassword, row.user_ID],
          (updateErr) => {
            if (updateErr) reject(updateErr);
            else resolve();
          }
        );
      });
    }

    console.log('Finished hashing existing passwords.');
  } catch (e) {
    console.error(e);
  } finally {
    db.end();
  }
});