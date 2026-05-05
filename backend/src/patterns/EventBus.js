// ══════════════════════════════════════════════════════
// Patrón Observer — Sistema de notificaciones
// RF-06: Notificaciones por correo y en plataforma
// ══════════════════════════════════════════════════════

const { v4: uuidv4 } = require("uuid");
const DatabaseConnection = require("../config/database");

// Interfaz IObservadorEvento (simulada)
class IObservadorEvento {
  notificar(evento) {
    throw new Error("notificar() debe ser implementado");
  }
}

// Observador concreto: Notificación en plataforma
class NotificacionPlataforma extends IObservadorEvento {
  notificar(evento) {
    const db = DatabaseConnection.getInstance().getDb();
    db.prepare(`
      INSERT INTO notificaciones (id, usuario_id, tipo, mensaje)
      VALUES (?, ?, ?, ?)
    `).run(uuidv4(), evento.usuario_id, evento.tipo, evento.mensaje);
    console.log(`[NotifPlataforma] ${evento.tipo}: ${evento.mensaje} → usuario ${evento.usuario_id}`);
  }
}

// Observador concreto: Notificación por correo (simulada en MVP)
class NotificacionEmail extends IObservadorEvento {
  notificar(evento) {
    // En producción: integrar con SendGrid
    console.log(`[NotifEmail] Enviando correo a ${evento.correo || "usuario"}: ${evento.mensaje}`);
  }
}

// Sujeto: EventBus (publicador de eventos)
class EventBus {
  constructor() {
    this.observadores = [];
  }

  suscribir(observador) {
    if (observador instanceof IObservadorEvento) {
      this.observadores.push(observador);
    }
  }

  desuscribir(observador) {
    this.observadores = this.observadores.filter((o) => o !== observador);
  }

  publicar(evento) {
    console.log(`[EventBus] Evento publicado: ${evento.tipo}`);
    this.observadores.forEach((obs) => {
      try {
        obs.notificar(evento);
      } catch (err) {
        console.error(`Error en observador:`, err.message);
      }
    });
  }
}

// Instancia global del EventBus con observadores registrados
const eventBus = new EventBus();
eventBus.suscribir(new NotificacionPlataforma());
eventBus.suscribir(new NotificacionEmail());

module.exports = { IObservadorEvento, NotificacionPlataforma, NotificacionEmail, EventBus, eventBus };
