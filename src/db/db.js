const sql = require('mssql');

let poolPromise = null;

async function getPool() {
  const { DB_USER, DB_PASSWORD, DB_SERVER, DB_DATABASE } = process.env;

  if (!DB_SERVER || !DB_DATABASE || !DB_USER || !DB_PASSWORD) {
    throw new Error('Chybí databázové proměnné prostředí (DB_SERVER, DB_DATABASE, DB_USER, DB_PASSWORD).');
  }

  if (!poolPromise) {
    const dbConfig = {
      user: DB_USER,
      password: DB_PASSWORD,
      server: DB_SERVER,
      database: DB_DATABASE,
      options: {
        encrypt: true,
        trustServerCertificate: true
      }
    };

    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then(pool => {
        console.log(`Připojeno k databázi: ${DB_DATABASE}`);
        return pool;
      })
      .catch(err => {
        poolPromise = null;
        throw err;
      });
  }

  return poolPromise;
}

module.exports = { sql, getPool };