// ══════════════════════════════════════════════════════
// Patrón Strategy — Estrategia de pago
// RNF-02: pasarela PCI-DSS | RN-03: escrow | RN-04: comisión 10%
// ══════════════════════════════════════════════════════

// Interfaz IEstrategiaPago (simulada)
class IEstrategiaPago {
  procesarPago(monto) {
    throw new Error("procesarPago() debe ser implementado");
  }
  reembolsar(monto) {
    throw new Error("reembolsar() debe ser implementado");
  }
}

// Estrategia concreta: Stripe
class PagoStripe extends IEstrategiaPago {
  procesarPago(monto) {
    // En producción: integrar con Stripe SDK
    console.log(`[Stripe] Procesando pago de $${monto} COP`);
    return {
      exito: true,
      transaccion_id: `stripe_${Date.now()}`,
      monto,
      metodo: "stripe",
    };
  }

  reembolsar(monto) {
    console.log(`[Stripe] Reembolsando $${monto} COP`);
    return { exito: true, monto };
  }
}

// Estrategia concreta: MercadoPago
class PagoMercadoPago extends IEstrategiaPago {
  procesarPago(monto) {
    console.log(`[MercadoPago] Procesando pago de $${monto} COP`);
    return {
      exito: true,
      transaccion_id: `mp_${Date.now()}`,
      monto,
      metodo: "mercadopago",
    };
  }

  reembolsar(monto) {
    console.log(`[MercadoPago] Reembolsando $${monto} COP`);
    return { exito: true, monto };
  }
}

// Selector de estrategia
function getEstrategiaPago(metodo) {
  switch (metodo) {
    case "stripe":
      return new PagoStripe();
    case "mercadopago":
      return new PagoMercadoPago();
    default:
      return new PagoStripe(); // Default
  }
}

module.exports = { IEstrategiaPago, PagoStripe, PagoMercadoPago, getEstrategiaPago };
