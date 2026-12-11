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

let poolPromise = null;

async function getPool() {
  if (!process.env.DB_SERVER) {
    throw new Error('Chybí proměnná DB_SERVER v nastavení Vercelu.');
  }
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .catch(err => {
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

module.exports = { sql, poolPromise };