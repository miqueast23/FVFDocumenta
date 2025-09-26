const { Pool } = require("pg")

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "player_management_system",
  password: process.env.DB_PASSWORD || "password",
  port: process.env.DB_PORT || 5432,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
})

// Verificar conexión
pool.on("connect", () => {
  console.log("Conectado a la base de datos PostgreSQL")
})

pool.on("error", (err) => {
  console.error("Error en la conexión a la base de datos:", err)
})

module.exports = pool
