// ══════════════════════════════════════════════════════
// Patrón State — Ciclo de vida de la Orden
// RF-05: Gestión de órdenes | RN-03: escrow
// Estados: Pendiente → EnProgreso → EnRevisión → Completada / Cancelada
// ══════════════════════════════════════════════════════

// Interfaz IEstadoOrden (simulada)
class IEstadoOrden {
  manejar(orden) {
    throw new Error("manejar() debe ser implementado");
  }
  siguiente() {
    throw new Error("siguiente() debe ser implementado");
  }
  getNombre() {
    throw new Error("getNombre() debe ser implementado");
  }
}

class EstadoPendiente extends IEstadoOrden {
  manejar(orden) {
    // El freelancer acepta y comienza a trabajar
    return { mensaje: "Orden aceptada, el freelancer puede comenzar a trabajar" };
  }
  siguiente() {
    return new EstadoEnProgreso();
  }
  getNombre() {
    return "pendiente";
  }
}

class EstadoEnProgreso extends IEstadoOrden {
  manejar(orden) {
    // El freelancer sube el entregable
    return { mensaje: "Entregable subido, esperando revisión del cliente" };
  }
  siguiente() {
    return new EstadoEnRevision();
  }
  getNombre() {
    return "en_progreso";
  }
}

class EstadoEnRevision extends IEstadoOrden {
  manejar(orden) {
    // El cliente aprueba la entrega → se libera el pago
    return { mensaje: "Entrega aprobada, pago liberado al freelancer (comisión 10% descontada)" };
  }
  siguiente() {
    return new EstadoCompletada();
  }
  getNombre() {
    return "en_revision";
  }
}

class EstadoCompletada extends IEstadoOrden {
  manejar(orden) {
    return { mensaje: "La orden ya está completada" };
  }
  siguiente() {
    return this; // Estado final
  }
  getNombre() {
    return "completada";
  }
}

class EstadoCancelada extends IEstadoOrden {
  manejar(orden) {
    return { mensaje: "La orden fue cancelada" };
  }
  siguiente() {
    return this; // Estado final
  }
  getNombre() {
    return "cancelada";
  }
}

// Factory de estados
function getEstado(nombre) {
  const estados = {
    pendiente: EstadoPendiente,
    en_progreso: EstadoEnProgreso,
    en_revision: EstadoEnRevision,
    completada: EstadoCompletada,
    cancelada: EstadoCancelada,
  };
  const Clase = estados[nombre];
  if (!Clase) throw new Error(`Estado no válido: ${nombre}`);
  return new Clase();
}

module.exports = {
  IEstadoOrden,
  EstadoPendiente,
  EstadoEnProgreso,
  EstadoEnRevision,
  EstadoCompletada,
  EstadoCancelada,
  getEstado,
};
