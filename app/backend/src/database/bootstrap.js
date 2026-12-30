// Aplica el esquema base (database/schema.sql) solo cuando la base de datos está vacía.
const fs = require('fs');
const path = require('path');
const { sequelize, Sequelize } = require('../config/sequelize');
const { esperarBaseDatos } = require('./esperarBaseDatos');

async function bootstrap() {
  const [fila] = await sequelize.query("SELECT to_regclass('public.libros') AS tabla;", {
    type: Sequelize.QueryTypes.SELECT,
  });
  if (fila.tabla) {
    console.log('[BOOTSTRAP] El esquema ya existe.');
    return;
  }
  const sql = fs.readFileSync(path.resolve(__dirname, '../../../database/schema.sql'), 'utf8');
  await sequelize.transaction((transaction) => sequelize.query(sql, { transaction }));
  console.log('[BOOTSTRAP] Esquema creado.');
}

esperarBaseDatos()
  .then(bootstrap)
  .then(() => sequelize.close())
  .catch((error) => {
    console.error(`[BOOTSTRAP] Error: ${error.message}`);
    process.exit(1);
  });
