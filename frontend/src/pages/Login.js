import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login({ correo, password });
      if (res.error) { setError(res.error); setLoading(false); return; }
      login(res.token, res.usuario);
      navigate("/dashboard");
    } catch { setError("Error de conexión al servidor"); }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 440, margin: "3rem auto" }}>
      <div className="card">
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.5rem" }}>Freelance<span style={{ color: "var(--blue-600)" }}>U</span></h1>
          <p style={{ color: "var(--gray-500)", fontSize: ".9rem" }}>Bienvenido de vuelta</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Correo institucional</label>
            <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="usuario@universidad.edu.co" required />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-blue" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Ingresando..." : "Iniciar Sesión"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: ".85rem", color: "var(--gray-500)" }}>
          ¿Aún no tienes cuenta? <Link to="/registro" style={{ color: "var(--blue-600)", fontWeight: 600 }}>Regístrate gratis</Link>
        </p>
      </div>
    </div>
  );
}
