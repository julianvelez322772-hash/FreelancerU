const express = require("express");
const cors = require("cors");
const path = require("path");
const DatabaseConnection = require("./src/config/database");

async function start() {
  const dbConn = DatabaseConnection.getInstance();
  await dbConn.init();

  const app = express();
  const PORT = process.env.PORT || 3001;
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));

  app.use("/api/auth", require("./src/routes/auth"));
  app.use("/api/gigs", require("./src/routes/gigs"));
  app.use("/api/ordenes", require("./src/routes/ordenes"));
  app.get("/api/health", (req, res) => res.json({ status: "ok", proyecto: "FreelanceU" }));
  app.get("/api/categorias", (req, res) => res.json(["Diseño Gráfico","Programación","Video","Redacción","UI/UX","Marketing","Traducción","Fotografía"]));

  app.listen(PORT, () => {
    console.log(`\n  FreelanceU API → http://localhost:${PORT}\n`);
  });
}
start().catch(console.error);
