const API = "http://localhost:3001/api";

function headers(token) {
  const h = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

export const api = {
  // Auth
  registro: (data) => fetch(`${API}/auth/registro`, { method: "POST", headers: headers(), body: JSON.stringify(data) }).then(r => r.json()),
  verificar: (data) => fetch(`${API}/auth/verificar`, { method: "POST", headers: headers(), body: JSON.stringify(data) }).then(r => r.json()),
  login: (data) => fetch(`${API}/auth/login`, { method: "POST", headers: headers(), body: JSON.stringify(data) }).then(r => r.json()),
  perfil: (token) => fetch(`${API}/auth/perfil`, { headers: headers(token) }).then(r => r.json()),

  // Gigs
  getGigs: (params = "") => fetch(`${API}/gigs${params ? "?" + params : ""}`).then(r => r.json()),
  getGig: (id) => fetch(`${API}/gigs/${id}`).then(r => r.json()),
  crearGig: (data, token) => fetch(`${API}/gigs`, { method: "POST", headers: headers(token), body: JSON.stringify(data) }).then(r => r.json()),
  misGigs: (token) => fetch(`${API}/gigs/mis/gigs`, { headers: headers(token) }).then(r => r.json()),

  // Ordenes
  crearOrden: (data, token) => fetch(`${API}/ordenes`, { method: "POST", headers: headers(token), body: JSON.stringify(data) }).then(r => r.json()),
  misOrdenes: (token) => fetch(`${API}/ordenes`, { headers: headers(token) }).then(r => r.json()),
  avanzarOrden: (id, token) => fetch(`${API}/ordenes/${id}/avanzar`, { method: "PATCH", headers: headers(token) }).then(r => r.json()),

  // Categorías
  categorias: () => fetch(`${API}/categorias`).then(r => r.json()),
};
