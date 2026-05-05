import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const HABILIDADES = ["Diseño Gráfico", "Programación", "Video", "Redacción", "UI/UX", "Marketing", "Traducción", "Fotografía"];

export default function Registro() {
  const [paso, setPaso] = useState(1);
  const [form, setForm] = useState({ rol: "", nombre: "", carrera: "", universidad: "", correo: "", password: "", confirmPassword: "", habilidades: [] });
  const [userId, setUserId] = useState(null);
  const [codigoServer, setCodigoServer] = useState("");
  const [codigo, setCodigo] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const update = (k, v) => setForm({ ...form, [k]: v });
  const toggleHab = (h) => {
    const habs = form.habilidades.includes(h) ? form.habilidades.filter((x) => x !== h) : [...form.habilidades, h];
    update("habilidades", habs);
  };

  const paso1Valid = form.rol && form.nombre && form.carrera && form.universidad;
  const paso2Valid = form.correo.endsWith(".edu.co") && form.password.length >= 6 && form.password === form.confirmPassword;

  const handlePaso2 = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.registro(form);
      if (res.error) { setError(res.error); setLoading(false); return; }
      setUserId(res.usuario_id);
      setCodigoServer(res.codigo);
      setPaso(3);
    } catch { setError("Error de conexión"); }
    setLoading(false);
  };

  const handleVerificar = async () => {
    setError("");
    setLoading(true);
    const cod = codigo.join("");
    try {
      const res = await api.verificar({ usuario_id: userId, codigo: cod });
      if (res.error) { setError(res.error); setLoading(false); return; }
      login(res.token, res.usuario);
      navigate("/dashboard");
    } catch { setError("Error de conexión"); }
    setLoading(false);
  };

  const handleCodeInput = (i, val) => {
    if (val.length > 1) return;
    const next = [...codigo];
    next[i] = val;
    setCodigo(next);
    if (val && i < 5) document.getElementById(`code-${i + 1}`)?.focus();
  };

  return (
    <div style={{ maxWidth: 520, margin: "2rem auto" }}>
      <div className="card">
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.5rem" }}>Únete a Freelance<span style={{ color: "var(--blue-600)" }}>U</span></h1>
          <p style={{ color: "var(--gray-500)", fontSize: ".9rem" }}>Crea tu cuenta en 3 pasos</p>
        </div>

        <div className="steps">
          <div className={`step ${paso === 1 ? "active" : paso > 1 ? "done" : ""}`}>1. Rol y datos</div>
          <div className={`step ${paso === 2 ? "active" : paso > 2 ? "done" : ""}`}>2. Correo</div>
          <div className={`step ${paso === 3 ? "active" : ""}`}>3. Verificar</div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* PASO 1 */}
        {paso === 1 && (
          <>
            <p className="section-title">¿Cómo quieres unirte?</p>
            <div className="role-cards">
              <div className={`role-card ${form.rol === "freelancer" ? "selected" : ""}`} onClick={() => update("rol", "freelancer")}>
                <h3>🎨 Freelancer</h3>
                <p>Ofrezco servicios</p>
              </div>
              <div className={`role-card ${form.rol === "cliente" ? "selected" : ""}`} onClick={() => update("rol", "cliente")}>
                <h3>🔍 Cliente</h3>
                <p>Busco talento</p>
              </div>
            </div>
            <div className="form-group">
              <label>Nombre completo *</label>
              <input value={form.nombre} onChange={(e) => update("nombre", e.target.value)} placeholder="Ej. Julian Velez" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Carrera *</label>
                <input value={form.carrera} onChange={(e) => update("carrera", e.target.value)} placeholder="Ej. Ing. de Sistemas" />
              </div>
              <div className="form-group">
                <label>Universidad *</label>
                <input value={form.universidad} onChange={(e) => update("universidad", e.target.value)} placeholder="Ej. Universidad de Antioquia" />
              </div>
            </div>
            <button className="btn btn-blue" style={{ width: "100%" }} disabled={!paso1Valid} onClick={() => setPaso(2)}>
              Continuar →
            </button>
          </>
        )}

        {/* PASO 2 */}
        {paso === 2 && (
          <>
            <div className="form-group">
              <label>Correo institucional *</label>
              <input type="email" value={form.correo} onChange={(e) => update("correo", e.target.value)} placeholder="usuario@universidad.edu.co" />
              <p className="form-hint">Solo se admiten correos con dominio .edu.co · RN-01</p>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Contraseña *</label>
                <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Mínimo 6 caracteres" />
              </div>
              <div className="form-group">
                <label>Confirmar *</label>
                <input type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} />
              </div>
            </div>
            {form.rol === "freelancer" && (
              <div className="form-group">
                <label>Habilidades principales (opcional)</label>
                <div className="chips">
                  {HABILIDADES.map((h) => (
                    <span key={h} className={`chip ${form.habilidades.includes(h) ? "selected" : ""}`} onClick={() => toggleHab(h)}>{h}</span>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: ".8rem" }}>
              <button className="btn btn-outline" onClick={() => setPaso(1)}>← Atrás</button>
              <button className="btn btn-blue" style={{ flex: 1 }} disabled={!paso2Valid || loading} onClick={handlePaso2}>
                {loading ? "Creando cuenta..." : "Crear mi cuenta →"}
              </button>
            </div>
          </>
        )}

        {/* PASO 3 */}
        {paso === 3 && (
          <div style={{ textAlign: "center" }}>
            <h2>Verifica tu correo</h2>
            <p style={{ color: "var(--gray-500)", margin: ".5rem 0" }}>Enviamos un código a <strong>{form.correo}</strong></p>
            <div className="alert alert-info">Código de verificación (demo): <strong>{codigoServer}</strong></div>
            <div className="code-input">
              {codigo.map((v, i) => (
                <input key={i} id={`code-${i}`} value={v} maxLength={1} onChange={(e) => handleCodeInput(i, e.target.value)} />
              ))}
            </div>
            <button className="btn btn-blue" style={{ width: "100%" }} disabled={codigo.join("").length < 6 || loading} onClick={handleVerificar}>
              {loading ? "Verificando..." : "Verificar y activar cuenta"}
            </button>
          </div>
        )}

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: ".85rem", color: "var(--gray-500)" }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color: "var(--blue-600)", fontWeight: 600 }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
