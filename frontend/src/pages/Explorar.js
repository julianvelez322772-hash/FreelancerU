import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const CATEGORIAS = ["Diseño Gráfico", "Programación", "Video", "Redacción", "UI/UX", "Marketing", "Traducción", "Fotografía"];

export default function Explorar() {
  const { token, isAuth, user } = useAuth();
  const [gigs, setGigs] = useState([]);
  const [filtros, setFiltros] = useState({ categoria: "", buscar: "" });
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [contracting, setContracting] = useState(null);

  const cargar = () => {
    const params = new URLSearchParams();
    if (filtros.categoria) params.set("categoria", filtros.categoria);
    if (filtros.buscar) params.set("buscar", filtros.buscar);
    api.getGigs(params.toString()).then(setGigs).catch(() => {});
  };

  useEffect(() => { cargar(); }, [filtros.categoria]);

  const handleBuscar = (e) => {
    e.preventDefault();
    cargar();
  };

  const handleContratar = async (gig) => {
    if (!isAuth) { setMsg({ text: "Debes iniciar sesión para contratar", type: "error" }); return; }
    setContracting(gig.id);
    try {
      const res = await api.crearOrden({ gig_id: gig.id, metodo_pago: "stripe" }, token);
      if (res.error) {
        setMsg({ text: res.error, type: "error" });
      } else {
        setMsg({ text: `¡Orden creada! Pago de $${gig.precio.toLocaleString()} COP retenido en escrow. El freelancer fue notificado.`, type: "success" });
      }
    } catch { setMsg({ text: "Error de conexión", type: "error" }); }
    setContracting(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Explorar servicios</h1>
          <p style={{ color: "var(--gray-500)", fontSize: ".9rem" }}>Encuentra talento estudiantil para tu proyecto</p>
        </div>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <form onSubmit={handleBuscar} className="filters">
        <input placeholder="Buscar por título o descripción..." value={filtros.buscar} onChange={(e) => setFiltros({ ...filtros, buscar: e.target.value })} style={{ flex: 1 }} />
        <select value={filtros.categoria} onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="btn btn-blue btn-sm">Buscar</button>
      </form>

      {gigs.length === 0 ? (
        <div className="empty">
          <h3>No hay servicios publicados aún</h3>
          <p>Los gigs aparecerán aquí cuando los freelancers publiquen sus servicios</p>
        </div>
      ) : (
        <div className="grid-3">
          {gigs.map((g) => (
            <div key={g.id} className="gig-card">
              <div className="gig-card-header">
                <div className="gig-card-title">{g.titulo}</div>
                <div className="gig-card-freelancer">{g.freelancer_nombre} · {g.universidad}</div>
              </div>
              <div className="gig-card-body">
                <p className="gig-card-desc">{g.descripcion}</p>
                <div style={{ marginTop: ".8rem", display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
                  <span className="tag tag-blue">{g.categoria}</span>
                  <span className="tag tag-gray">⏱ {g.tiempo_entrega} días</span>
                  {g.calificacion_promedio > 0 && <span className="tag tag-amber">★ {g.calificacion_promedio.toFixed(1)}</span>}
                </div>
              </div>
              <div className="gig-card-footer">
                <span className="gig-price">${g.precio.toLocaleString()} COP</span>
                {isAuth && user?.rol === "cliente" && (
                  <button className="btn btn-blue btn-sm" disabled={contracting === g.id} onClick={() => handleContratar(g)}>
                    {contracting === g.id ? "Procesando..." : "Contratar"}
                  </button>
                )}
                {isAuth && user?.rol === "freelancer" && user?.id === g.freelancer_id && (
                  <span className="tag tag-green">Tu gig</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
