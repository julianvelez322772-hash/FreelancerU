const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const DatabaseConnection = require("../config/database");
const { getFactory } = require("../patterns/UserFactory");
const { eventBus } = require("../patterns/EventBus");
const { generarToken, authMiddleware } = require("../middleware/auth");

// ══ POST /api/auth/registro ══ HU-01: Registro de usuario
router.post("/registro", async (req, res) => {
  try {
    const { nombre, correo, password, rol, universidad, carrera, habilidades } = req.body;

    if (!nombre || !correo || !password || !rol || !universidad || !carrera) {
      return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    // Factory Method: seleccionar factory según rol
    const factory = getFactory(rol);
    const usuario = await factory.crearUsuario({
      nombre, correo, password, universidad, carrera, habilidades,
    });

    const db = DatabaseConnection.getInstance().getDb();

    // Verificar si el correo ya existe
    const existe = db.prepare("SELECT id FROM usuarios WHERE correo = ?").get(correo);
    if (existe) {
      return res.status(409).json({ error: "El correo ya está registrado" });
    }

    // Insertar usuario
    db.prepare(`
      INSERT INTO usuarios (id, nombre, correo, password_hash, rol, universidad, carrera, habilidades, descripcion, calificacion_promedio, saldo, estado, codigo_verificacion)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      usuario.id, usuario.nombre, usuario.correo, usuario.password_hash,
      usuario.rol, usuario.universidad, usuario.carrera, usuario.habilidades,
      usuario.descripcion, usuario.calificacion_promedio, usuario.saldo,
      usuario.estado, usuario.codigo_verificacion
    );

    // Observer: publicar evento de verificación
    eventBus.publicar({
      tipo: "VERIFICAR_CORREO",
      usuario_id: usuario.id,
      correo: usuario.correo,
      mensaje: `Código de verificación: ${usuario.codigo_verificacion}`,
    });

    res.status(201).json({
      mensaje: "Usuario creado. Revisa tu correo para el código de verificación.",
      usuario_id: usuario.id,
      codigo: usuario.codigo_verificacion, // En producción no se devuelve
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ══ POST /api/auth/verificar ══ HU-01: Verificar correo
router.post("/verificar", (req, res) => {
  const { usuario_id, codigo } = req.body;
  const db = DatabaseConnection.getInstance().getDb();

  const usuario = db.prepare("SELECT * FROM usuarios WHERE id = ?").get(usuario_id);
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
  if (usuario.estado === "activa") return res.status(400).json({ error: "La cuenta ya está activa" });
  if (usuario.codigo_verificacion !== codigo) {
    return res.status(400).json({ error: "Código de verificación incorrecto" });
  }

  db.prepare("UPDATE usuarios SET estado = 'activa', codigo_verificacion = NULL WHERE id = ?").run(usuario_id);

  const token = generarToken(usuario);
  res.json({ mensaje: "Cuenta activada exitosamente", token, usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol } });
});

// ══ POST /api/auth/login ══
router.post("/login", async (req, res) => {
  const { correo, password } = req.body;
  const db = DatabaseConnection.getInstance().getDb();

  const usuario = db.prepare("SELECT * FROM usuarios WHERE correo = ?").get(correo);
  if (!usuario) return res.status(401).json({ error: "Credenciales inválidas" });
  if (usuario.estado !== "activa") return res.status(403).json({ error: "Cuenta no verificada" });

  const match = await bcrypt.compare(password, usuario.password_hash);
  if (!match) return res.status(401).json({ error: "Credenciales inválidas" });

  const token = generarToken(usuario);
  res.json({
    token,
    usuario: {
      id: usuario.id, nombre: usuario.nombre, correo: usuario.correo,
      rol: usuario.rol, universidad: usuario.universidad, carrera: usuario.carrera,
      habilidades: JSON.parse(usuario.habilidades || "[]"),
      calificacion_promedio: usuario.calificacion_promedio, saldo: usuario.saldo,
    },
  });
});

// ══ GET /api/auth/perfil ══
router.get("/perfil", authMiddleware, (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const u = db.prepare("SELECT * FROM usuarios WHERE id = ?").get(req.user.id);
  if (!u) return res.status(404).json({ error: "Usuario no encontrado" });
  const { password_hash, codigo_verificacion, ...perfil } = u;
  perfil.habilidades = JSON.parse(perfil.habilidades || "[]");
  res.json(perfil);
});

module.exports = router;
