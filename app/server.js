const express = require("express");
const { Pool } = require("pg");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./openapi.json");

const app = express();

// Démos 2 et 3 : pas de base. Démo 4 : Compose fournit DATABASE_URL.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null;

// Swagger : http://localhost:3000/docs
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.get("/health", (req, res) => res.send("ok"));

app.get("/", async (req, res) => {
  const reponse = { message: "Bonjour depuis un conteneur Docker !" };
  if (pool) {
    await pool.query("INSERT INTO visites DEFAULT VALUES");
    const { rows } = await pool.query("SELECT count(*)::int AS total FROM visites");
    reponse.visites = rows[0].total;
  }
  res.json(reponse);
});

async function demarrer() {
  if (pool) {
    await pool.query("CREATE TABLE IF NOT EXISTS visites (id SERIAL PRIMARY KEY)");
  }
  app.listen(3000, () => console.log("API sur le port 3000"));
}

demarrer();
