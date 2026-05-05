import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const CATEGORIAS = ["Diseño Gráfico", "Programación", "Video", "Redacción", "UI/UX", "Marketing", "Traducción", "Fotografía"];

export default function Dashboard() {
  const { user, token } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [gigForm, setGigForm] = useState({ titulo: "", descripcion: "", precio: "", categoria: "", tiempo_entrega: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (token) api.misOrdenes(token).then(setOrdenes).catch(() => {});
  }, [token]);

  const handleCrearGig = async () => {
    const res = await api.crearGig({ ...gigForm, precio: Number(gigForm.precio), tiempo_entrega: Number(gigForm.tiempo_entrega), imagenes: [] }, token);
    if (res.error) { setMsg(res.error); return; }
    setMsg("¡Gig publicado exitosamente!");
    setShowModal(false);
    setGigForm({ titulo: "", descripcion: "", precio: "", categoria: "", tiempo_entrega: "" });
  };

  const activas = ordenes.filter((o) => o.estado !== "completada" && o.estado !== "cancelada");
  const completadas = ordenes.filter((o) => o.estado === "completada");

  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", marginBottom: ".3rem" }}>Hola, {user?.nombre?.split(" ")[0]} 👋</h1>
      <p style={{ color: "var(--gray-500)", marginBottom: "1.5rem" }}>{user?.rol === "freelancer" ? "Panel de freelancer" : "Panel de cliente"} · {user?.universidad}</p>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="stats">
        <div className="stat-card"><div className="stat-value">{activas.length}</div><div className="stat-label">Órdenes activas</div></div>
        <div className="stat-card"><div className="stat-value">{completadas.length}</div><div className="stat-label">Completadas</div></div>
        <div className="stat-card"><div className="stat-value">${(user?.saldo || 0).toLocaleString()}</div><div className="stat-label">Saldo</div></div>
        <div className="stat-card"><div className="stat-value">{user?.calificacion_promedio || "—"}</div><div className="stat-label">Calificación</div></div>
      </div>

      {user?.rol === "freelancer" && (
        <div style={{ marginBottom: "2rem" }}>
          <button className="btn btn-blue" onClick={() => setShowModal(true)}>+ Publicar nuevo servicio</button>
        </div>
      )}

      <h2 className="section-title">Mis órdenes recientes</h2>
      {ordenes.length === 0 ? (
        <div className="empty"><h3>Sin órdenes aún</h3><p>Las órdenes aparecerán aquí cuando contrates o recibas servicios</p></div>
      ) : (
        <div className="grid-2">
          {ordenes.slice(0, 6).map((o) => (
            <div key={o.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>{o.gig_titulo}</strong>
                <p style={{ fontSize: ".8rem", color: "var(--gray-500)" }}>
                  {user?.rol === "freelancer" ? `Cliente: ${o.cliente_nombre}` : `Freelancer: ${o.freelancer_nombre}`}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <span className={`status status-${o.estado}`}>{o.estado.replace("_", " ")}</span>
                <p style={{ fontSize: ".85rem", fontWeight: 700, color: "var(--blue-600)", marginTop: ".3rem" }}>${o.monto?.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal crear gig */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Publicar nuevo servicio</h2>
            <p style={{ color: "var(--gray-500)", fontSize: ".85rem", marginBottom: "1rem" }}>Completa los datos de tu gig · RF-03</p>
            <div className="form-group">
              <label>Título del servicio *</label>
              <input value={gigForm.titulo} onChange={(e) => setGigForm({ ...gigForm, titulo: e.target.value })} placeholder="Ej. Diseño de identidad visual completa" />
            </div>
            <div className="form-group">
              <label>Descripción *</label>
              <textarea rows={3} value={gigForm.descripcion} onChange={(e) => setGigForm({ ...gigForm, descripcion: e.target.value })} placeholder="Describe tu servicio..." />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Categoría *</label>
                <select value={gigForm.categoria} onChange={(e) => setGigForm({ ...gigForm, categoria: e.target.value })}>
                  <option value="">Seleccionar</option>
                  {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Precio (COP) *</label>
                <input type="number" value={gigForm.precio} onChange={(e) => setGigForm({ ...gigForm, precio: e.target.value })} placeholder="250000" />
              </div>
            </div>
            <div className="form-group">
              <label>Tiempo de entrega (días) *</label>
              <input type="number" value={gigForm.tiempo_entrega} onChange={(e) => setGigForm({ ...gigForm, tiempo_entrega: e.target.value })} placeholder="7" max={30} />
              <p className="form-hint">Máximo 30 días calendario · RN-07</p>
            </div>
            <div style={{ display: "flex", gap: ".8rem", marginTop: "1rem" }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-blue" style={{ flex: 1 }} onClick={handleCrearGig}
                disabled={!gigForm.titulo || !gigForm.descripcion || !gigForm.precio || !gigForm.categoria || !gigForm.tiempo_entrega}>
                Publicar servicio →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
