const sql = require('mssql');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

if (!process.env.DB_SERVER) {
  console.error('CHYBA: Proměnná DB_SERVER nebyla načtena. Zkontroluj umístění a obsah souboru .env');
}

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then(pool => {
    console.log('Připojeno k databázi:', process.env.DB_DATABASE);
    return pool;
  })
  .catch(err => {
    console.error('Chyba připojení k DB:', err.message);
    return null;
  });

module.exports = { sql, poolPromise };