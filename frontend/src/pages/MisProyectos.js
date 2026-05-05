import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function MisProyectos() {
  const { user, token } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [msg, setMsg] = useState("");

  const cargar = () => {
    if (token) {
      api.misOrdenes(token).then(setOrdenes).catch(() => {});
      if (user?.rol === "freelancer") api.misGigs(token).then(setGigs).catch(() => {});
    }
  };

  useEffect(() => { cargar(); }, [token, user]);

  const avanzar = async (id) => {
    const res = await api.avanzarOrden(id, token);
    if (res.error) { setMsg(res.error); return; }
    setMsg(`${res.mensaje} (${res.estado_anterior} → ${res.estado_nuevo})`);
    cargar();
  };

  const puedeAvanzar = (orden) => {
    if (orden.estado === "completada" || orden.estado === "cancelada") return false;
    if (orden.estado === "pendiente" && user?.id === orden.freelancer_id) return true;
    if (orden.estado === "en_progreso" && user?.id === orden.freelancer_id) return true;
    if (orden.estado === "en_revision" && user?.id === orden.cliente_id) return true;
    return false;
  };

  const textoBoton = (estado) => {
    const textos = { pendiente: "Aceptar orden", en_progreso: "Entregar trabajo", en_revision: "Aprobar entrega" };
    return textos[estado] || "Avanzar";
  };

  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}>Mis Proyectos</h1>
      {msg && <div className="alert alert-success">{msg}</div>}

      {user?.rol === "freelancer" && gigs.length > 0 && (
        <>
          <h2 className="section-title">Mis servicios publicados ({gigs.length})</h2>
          <div className="grid-3" style={{ marginBottom: "2rem" }}>
            {gigs.map((g) => (
              <div key={g.id} className="card">
                <strong>{g.titulo}</strong>
                <p style={{ fontSize: ".8rem", color: "var(--gray-500)", margin: ".3rem 0" }}>{g.categoria} · {g.tiempo_entrega} días</p>
                <span className="gig-price">${g.precio.toLocaleString()} COP</span>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="section-title">Órdenes ({ordenes.length})</h2>
      {ordenes.length === 0 ? (
        <div className="empty"><h3>Sin órdenes</h3><p>Aquí verás tus órdenes activas y completadas</p></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {ordenes.map((o) => (
            <div key={o.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: ".6rem", marginBottom: ".3rem" }}>
                  <strong>{o.gig_titulo}</strong>
                  <span className={`status status-${o.estado}`}>{o.estado.replace(/_/g, " ")}</span>
                </div>
                <p style={{ fontSize: ".8rem", color: "var(--gray-500)" }}>
                  {user?.rol === "freelancer" ? `Cliente: ${o.cliente_nombre}` : `Freelancer: ${o.freelancer_nombre}`}
                  {" · "}{o.categoria}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span style={{ fontWeight: 700, color: "var(--blue-600)" }}>${o.monto?.toLocaleString()} COP</span>
                {puedeAvanzar(o) && (
                  <button className="btn btn-green btn-sm" onClick={() => avanzar(o.id)}>{textoBoton(o.estado)}</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
