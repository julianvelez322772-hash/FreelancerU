const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const DatabaseConnection = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

// ══ GET /api/gigs ══ RF-04: Búsqueda con filtros
router.get("/", (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const { categoria, precio_min, precio_max, calificacion, buscar } = req.query;

  let query = `
    SELECT g.*, u.nombre as freelancer_nombre, u.universidad, u.calificacion_promedio
    FROM gigs g JOIN usuarios u ON g.freelancer_id = u.id
    WHERE g.estado = 1
  `;
  const params = [];

  if (categoria) { query += " AND g.categoria = ?"; params.push(categoria); }
  if (precio_min) { query += " AND g.precio >= ?"; params.push(Number(precio_min)); }
  if (precio_max) { query += " AND g.precio <= ?"; params.push(Number(precio_max)); }
  if (calificacion) { query += " AND u.calificacion_promedio >= ?"; params.push(Number(calificacion)); }
  if (buscar) { query += " AND (g.titulo LIKE ? OR g.descripcion LIKE ?)"; params.push(`%${buscar}%`, `%${buscar}%`); }

  query += " ORDER BY g.fecha_creacion DESC";

  const gigs = db.prepare(query).all(...params);
  gigs.forEach((g) => (g.imagenes = JSON.parse(g.imagenes || "[]")));
  res.json(gigs);
});

// ══ GET /api/gigs/:id ══
router.get("/:id", (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const gig = db.prepare(`
    SELECT g.*, u.nombre as freelancer_nombre, u.universidad, u.calificacion_promedio,
           u.habilidades, u.descripcion as freelancer_desc
    FROM gigs g JOIN usuarios u ON g.freelancer_id = u.id WHERE g.id = ?
  `).get(req.params.id);
  if (!gig) return res.status(404).json({ error: "Gig no encontrado" });
  gig.imagenes = JSON.parse(gig.imagenes || "[]");
  gig.habilidades = JSON.parse(gig.habilidades || "[]");
  res.json(gig);
});

// ══ POST /api/gigs ══ HU-02: Publicación de gig (RF-03)
router.post("/", authMiddleware, (req, res) => {
  if (req.user.rol !== "freelancer") {
    return res.status(403).json({ error: "Solo freelancers pueden publicar gigs" });
  }

  const { titulo, descripcion, precio, categoria, tiempo_entrega, imagenes } = req.body;

  if (!titulo || !descripcion || !precio || !categoria || !tiempo_entrega) {
    return res.status(400).json({ error: "Todos los campos obligatorios deben completarse" });
  }

  // RN-07: máximo 30 días
  if (tiempo_entrega > 30) {
    return res.status(400).json({ error: "El tiempo de entrega no puede superar 30 días (RN-07)" });
  }

  // RF-03: máximo 5 imágenes
  const imgs = imagenes || [];
  if (imgs.length > 5) {
    return res.status(400).json({ error: "Máximo 5 imágenes de muestra permitidas" });
  }

  const db = DatabaseConnection.getInstance().getDb();
  const id = uuidv4();

  db.prepare(`
    INSERT INTO gigs (id, freelancer_id, titulo, descripcion, precio, categoria, tiempo_entrega, imagenes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, titulo, descripcion, precio, categoria, tiempo_entrega, JSON.stringify(imgs));

  res.status(201).json({ mensaje: "Gig publicado exitosamente", gig_id: id });
});

// ══ GET /api/gigs/mis/gigs ══ Mis gigs (freelancer)
router.get("/mis/gigs", authMiddleware, (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const gigs = db.prepare("SELECT * FROM gigs WHERE freelancer_id = ? ORDER BY fecha_creacion DESC").all(req.user.id);
  gigs.forEach((g) => (g.imagenes = JSON.parse(g.imagenes || "[]")));
  res.json(gigs);
});

module.exports = router;
