const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const DatabaseConnection = require("../config/database");
const { authMiddleware } = require("../middleware/auth");
const { getEstado } = require("../patterns/OrderState");
const { getEstrategiaPago } = require("../patterns/PaymentStrategy");
const { eventBus } = require("../patterns/EventBus");

// ══ POST /api/ordenes ══ HU-03: Contratación de servicio
router.post("/", authMiddleware, (req, res) => {
  const { gig_id, metodo_pago } = req.body;
  const db = DatabaseConnection.getInstance().getDb();

  // Obtener gig
  const gig = db.prepare("SELECT * FROM gigs WHERE id = ? AND estado = 1").get(gig_id);
  if (!gig) return res.status(404).json({ error: "Gig no encontrado" });

  // RN-02: Un freelancer no puede contratar sus propios servicios
  if (gig.freelancer_id === req.user.id) {
    return res.status(403).json({ error: "No puedes contratar tu propio servicio (RN-02)" });
  }

  // Strategy: procesar pago según método seleccionado
  const estrategia = getEstrategiaPago(metodo_pago || "stripe");
  const resultadoPago = estrategia.procesarPago(gig.precio);

  if (!resultadoPago.exito) {
    return res.status(402).json({ error: "Error al procesar el pago" });
  }

  // RN-04: comisión del 10%
  const comision = gig.precio * 0.10;
  const ordenId = uuidv4();
  const pagoId = uuidv4();

  // State: crear orden en estado Pendiente
  const estadoInicial = getEstado("pendiente");

  db.prepare(`
    INSERT INTO ordenes (id, gig_id, cliente_id, freelancer_id, estado, monto, comision)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(ordenId, gig_id, req.user.id, gig.freelancer_id, estadoInicial.getNombre(), gig.precio, comision);

  // RN-03: pago retenido en escrow
  db.prepare(`
    INSERT INTO pagos (id, orden_id, monto, comision, estado, metodo)
    VALUES (?, ?, ?, ?, 'retenido', ?)
  `).run(pagoId, ordenId, gig.precio, comision, resultadoPago.metodo);

  // Observer: notificar al freelancer
  eventBus.publicar({
    tipo: "NUEVA_ORDEN",
    usuario_id: gig.freelancer_id,
    mensaje: `Nueva orden recibida para "${gig.titulo}" por $${gig.precio.toLocaleString()} COP`,
  });

  res.status(201).json({
    mensaje: "Orden creada exitosamente. Pago retenido en escrow.",
    orden_id: ordenId,
    estado: estadoInicial.getNombre(),
    pago: { id: pagoId, monto: gig.precio, comision, estado: "retenido" },
  });
});

// ══ PATCH /api/ordenes/:id/avanzar ══ State: avanzar estado
router.patch("/:id/avanzar", authMiddleware, (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const orden = db.prepare("SELECT * FROM ordenes WHERE id = ?").get(req.params.id);
  if (!orden) return res.status(404).json({ error: "Orden no encontrada" });

  // Obtener estado actual y avanzar
  const estadoActual = getEstado(orden.estado);
  const resultado = estadoActual.manejar(orden);
  const siguienteEstado = estadoActual.siguiente();

  db.prepare("UPDATE ordenes SET estado = ? WHERE id = ?").run(siguienteEstado.getNombre(), orden.id);

  // Si pasa a completada, liberar pago
  if (siguienteEstado.getNombre() === "completada") {
    const pago = db.prepare("SELECT * FROM pagos WHERE orden_id = ?").get(orden.id);
    if (pago) {
      const montoNeto = pago.monto - pago.comision;
      db.prepare("UPDATE pagos SET estado = 'liberado', fecha_liberacion = datetime('now') WHERE id = ?").run(pago.id);
      db.prepare("UPDATE usuarios SET saldo = saldo + ? WHERE id = ?").run(montoNeto, orden.freelancer_id);

      eventBus.publicar({
        tipo: "PAGO_LIBERADO",
        usuario_id: orden.freelancer_id,
        mensaje: `Pago de $${montoNeto.toLocaleString()} COP liberado (comisión 10% descontada)`,
      });
    }
  }

  // Observer: notificar cambio de estado
  const destinatario = req.user.id === orden.freelancer_id ? orden.cliente_id : orden.freelancer_id;
  eventBus.publicar({
    tipo: "CAMBIO_ESTADO_ORDEN",
    usuario_id: destinatario,
    mensaje: `Orden actualizada a estado: ${siguienteEstado.getNombre()}`,
  });

  res.json({
    mensaje: resultado.mensaje,
    orden_id: orden.id,
    estado_anterior: estadoActual.getNombre(),
    estado_nuevo: siguienteEstado.getNombre(),
  });
});

// ══ GET /api/ordenes ══ Mis órdenes
router.get("/", authMiddleware, (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const ordenes = db.prepare(`
    SELECT o.*, g.titulo as gig_titulo, g.categoria, g.precio,
           uf.nombre as freelancer_nombre, uc.nombre as cliente_nombre
    FROM ordenes o
    JOIN gigs g ON o.gig_id = g.id
    JOIN usuarios uf ON o.freelancer_id = uf.id
    JOIN usuarios uc ON o.cliente_id = uc.id
    WHERE o.cliente_id = ? OR o.freelancer_id = ?
    ORDER BY o.fecha_inicio DESC
  `).all(req.user.id, req.user.id);
  res.json(ordenes);
});

// ══ GET /api/ordenes/:id ══
router.get("/:id", authMiddleware, (req, res) => {
  const db = DatabaseConnection.getInstance().getDb();
  const orden = db.prepare(`
    SELECT o.*, g.titulo as gig_titulo, g.categoria, g.descripcion as gig_desc,
           uf.nombre as freelancer_nombre, uc.nombre as cliente_nombre,
           p.estado as pago_estado, p.monto as pago_monto, p.comision as pago_comision
    FROM ordenes o
    JOIN gigs g ON o.gig_id = g.id
    JOIN usuarios uf ON o.freelancer_id = uf.id
    JOIN usuarios uc ON o.cliente_id = uc.id
    LEFT JOIN pagos p ON p.orden_id = o.id
    WHERE o.id = ?
  `).get(req.params.id);
  if (!orden) return res.status(404).json({ error: "Orden no encontrada" });
  res.json(orden);
});

module.exports = router;
