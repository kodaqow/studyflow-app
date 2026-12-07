const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: true,
    trustServerCertificate: true // Nutné pro školní servery bez komerčního SSL certifikátu
  }
};

const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then(pool => {
    console.log('Připojeno k MS SQL databázi:', process.env.DB_DATABASE);
    return pool;
  })
  .catch(err => {
    console.error('Chyba připojení k databázi:', err.message);
    throw err;
  });

module.exports = { sql, poolPromise };